"""EmailTriageEnv — main OpenEnv interface implementation."""

from __future__ import annotations

from typing import Any, Dict, Optional, Tuple

from .email_bank import get_emails, get_ground_truth
from .graders import GRADERS
from .models import Action, Observation, Reward, StepResult
from .tasks import TASKS, TaskDefinition


class EmailTriageEnv:
    """OpenEnv-compliant email triage environment.

    Simulates a real-world inbox triage workflow across three difficulty levels.

    Usage::

        env = EmailTriageEnv(task_id="classify_urgency")
        obs  = env.reset()
        while True:
            action = agent.act(obs)  # returns Action
            result = env.step(action)
            if result.done:
                break

    Implements:  step() / reset() / state()  (OpenEnv spec).
    """

    VALID_TASKS = list(TASKS.keys())

    def __init__(self, task_id: str = "classify_urgency") -> None:
        if task_id not in TASKS:
            raise ValueError(f"Unknown task_id '{task_id}'. Choose from: {self.VALID_TASKS}")
        self._task_def: TaskDefinition = TASKS[task_id]
        self._emails = get_emails(task_id)
        self._grader = GRADERS[task_id]

        # Runtime state
        self._step_idx: int = 0
        self._cumulative_reward: float = 0.0
        self._done: bool = False
        self._history: list[dict] = []
        self._consecutive_skips: int = 0

    # ── Core OpenEnv interface ───────────────────────────────────────────────

    def reset(self) -> Observation:
        """Reset the environment to the first email. Returns initial Observation."""
        self._step_idx = 0
        self._cumulative_reward = 0.0
        self._done = False
        self._history = []
        self._consecutive_skips = 0
        return self._make_observation()

    def step(self, action: Action) -> StepResult:
        """Process the action for the current email.

        Returns StepResult(observation, reward, done, info).
        Raises RuntimeError if called after episode is done.
        """
        if self._done:
            raise RuntimeError("Episode is done. Call reset() to start a new one.")

        email = self._emails[self._step_idx]
        gt = get_ground_truth(email.email_id)

        # Consecutive-skip penalty (prevent lazy agents)
        if action.skip:
            self._consecutive_skips += 1
        else:
            self._consecutive_skips = 0

        loop_penalty = 0.0
        if self._consecutive_skips >= 3:
            loop_penalty = -0.3  # penalise loop / infinite-skip strategy

        reward = self._grader(action, gt)
        reward = Reward(
            **reward.model_dump() | {
                "total": round(reward.total + loop_penalty, 4),
                "penalty": round(reward.penalty + loop_penalty, 4),
            }
        )

        self._cumulative_reward += reward.total
        self._history.append({
            "step": self._step_idx,
            "email_id": email.email_id,
            "action": action.model_dump(),
            "reward": reward.model_dump(),
        })

        self._step_idx += 1
        self._done = (
            self._step_idx >= len(self._emails)
            or self._step_idx >= self._task_def.max_steps
        )

        next_obs = self._make_observation() if not self._done else self._terminal_observation()

        return StepResult(
            observation=next_obs,
            reward=reward,
            done=self._done,
            info={
                "step": self._step_idx,
                "cumulative_reward": round(self._cumulative_reward, 4),
                "consecutive_skips": self._consecutive_skips,
                "loop_penalty_applied": loop_penalty != 0.0,
            },
        )

    def state(self) -> Dict[str, Any]:
        """Return the full current environment state (for inspection / checkpointing)."""
        return {
            "task_id": self._task_def.task_id,
            "task_name": self._task_def.name,
            "difficulty": self._task_def.difficulty.value,
            "step": self._step_idx,
            "max_steps": self._task_def.max_steps,
            "total_emails": len(self._emails),
            "done": self._done,
            "cumulative_reward": round(self._cumulative_reward, 4),
            "mean_reward": (
                round(self._cumulative_reward / self._step_idx, 4)
                if self._step_idx > 0 else 0.0
            ),
            "history_length": len(self._history),
            "history": self._history,
        }

    # ── Internal helpers ─────────────────────────────────────────────────────

    def _make_observation(self) -> Observation:
        email = self._emails[self._step_idx]
        return Observation(
            task_id=self._task_def.task_id,
            task_description=self._task_def.objective,
            step=self._step_idx,
            max_steps=self._task_def.max_steps,
            email=email,
            inbox_remaining=len(self._emails) - self._step_idx - 1,
            cumulative_reward=round(self._cumulative_reward, 4),
            info={"difficulty": self._task_def.difficulty.value},
        )

    def _terminal_observation(self) -> Observation:
        """Placeholder observation returned when episode ends."""
        last_email = self._emails[-1]
        return Observation(
            task_id=self._task_def.task_id,
            task_description="Episode complete.",
            step=self._step_idx,
            max_steps=self._task_def.max_steps,
            email=last_email,
            inbox_remaining=0,
            cumulative_reward=round(self._cumulative_reward, 4),
            info={"done": True, "difficulty": self._task_def.difficulty.value},
        )
