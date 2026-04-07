#!/usr/bin/env python3
"""Baseline inference script for EmailTriageEnv.

Runs a GPT model against all three tasks and reports reproducible scores.

Usage:
    export OPENAI_API_KEY=sk-...
    python baseline_agent.py

Optional:
    python baseline_agent.py --model gpt-4o-mini --seed 42
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any, Dict

try:
    from openai import OpenAI
except ImportError:
    print("ERROR: openai package not installed. Run: pip install openai")
    sys.exit(1)

from email_triage_env import EmailTriageEnv
from email_triage_env.models import Action, UrgencyLabel, DepartmentLabel
from email_triage_env.tasks import TASKS


# ─── Prompt templates ─────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are an expert email triage assistant. 
For each email provided, you output a structured JSON response with the fields requested.
Be precise, professional, and concise."""


def build_user_prompt(obs_dict: dict, task_id: str) -> str:
    task = TASKS[task_id]
    email = obs_dict["email"]
    prompt = f"""Task: {task.objective}

Email to process:
  From: {email['sender']}
  Subject: {email['subject']}
  Body: {email['body']}
  Received: {email['timestamp']}

Return ONLY a JSON object with these fields: {task.required_fields}

Valid urgency values: critical, high, medium, low, spam
Valid department values: sales, support, billing, legal, hr, engineering, marketing, other

For summary: 10-40 word single sentence capturing core issue and any deadline.
For reply: professional first-response email (100-200 words), start with greeting.

JSON only, no markdown:"""
    return prompt


# ─── Parse LLM response ───────────────────────────────────────────────────────

def parse_action(response_text: str, task_id: str) -> Action:
    """Parse LLM JSON response into an Action object."""
    # Strip markdown code fences if present
    text = response_text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])

    try:
        data: dict = json.loads(text)
    except json.JSONDecodeError:
        # Fallback: return a skip action
        print(f"  [WARN] Could not parse JSON: {text[:100]}")
        return Action(skip=True)

    # Validate enum fields
    urgency = None
    if "urgency" in data:
        try:
            urgency = UrgencyLabel(data["urgency"].lower())
        except (ValueError, AttributeError):
            pass

    department = None
    if "department" in data:
        try:
            department = DepartmentLabel(data["department"].lower())
        except (ValueError, AttributeError):
            pass

    return Action(
        urgency=urgency,
        department=department,
        summary=data.get("summary"),
        reply=data.get("reply"),
        skip=False,
    )


# ─── Run one task ─────────────────────────────────────────────────────────────

def run_task(client: OpenAI, task_id: str, model: str, seed: int, verbose: bool) -> dict:
    print(f"\n{'='*60}")
    print(f"  Task: {TASKS[task_id].name} ({TASKS[task_id].difficulty.value.upper()})")
    print(f"{'='*60}")

    env = EmailTriageEnv(task_id=task_id)
    obs = env.reset()

    step_rewards = []
    step_num = 0

    while True:
        obs_dict = obs.model_dump()
        user_prompt = build_user_prompt(obs_dict, task_id)

        if verbose:
            print(f"  Step {step_num}: email={obs.email.email_id} subject='{obs.email.subject[:50]}'")

        # Call the LLM
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": user_prompt},
            ],
            temperature=0.0,
            seed=seed,
            max_tokens=512,
        )

        reply_text = response.choices[0].message.content or ""
        action = parse_action(reply_text, task_id)
        result = env.step(action)

        step_rewards.append(result.reward.total)

        if verbose:
            print(f"    Reward: {result.reward.total:.4f} "
                  f"(urgency={result.reward.urgency_score:.2f}, "
                  f"routing={result.reward.routing_score:.2f}, "
                  f"summary={result.reward.summary_score:.2f}, "
                  f"reply={result.reward.reply_score:.2f})")

        if result.done:
            break

        obs = result.observation
        step_num += 1

    final_state = env.state()
    mean_score = final_state["mean_reward"]

    print(f"  Steps completed: {final_state['step']}")
    print(f"  Step rewards:    {[round(r, 3) for r in step_rewards]}")
    print(f"  Mean score:      {mean_score:.4f}")

    return {
        "task_id": task_id,
        "task_name": TASKS[task_id].name,
        "difficulty": TASKS[task_id].difficulty.value,
        "model": model,
        "seed": seed,
        "steps": final_state["step"],
        "step_rewards": step_rewards,
        "mean_score": mean_score,
        "cumulative_reward": final_state["cumulative_reward"],
    }


# ─── Main ─────────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(description="EmailTriageEnv baseline agent")
    parser.add_argument("--model",   default="gpt-4o-mini",  help="OpenAI model name")
    parser.add_argument("--seed",    type=int, default=42,   help="Random seed for reproducibility")
    parser.add_argument("--verbose", action="store_true",    help="Print per-step details")
    parser.add_argument("--output",  default="baseline_results.json", help="Output JSON file")
    args = parser.parse_args()

    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        print("ERROR: OPENAI_API_KEY environment variable not set.")
        sys.exit(1)

    client = OpenAI(api_key=api_key)

    print(f"\nEmailTriageEnv Baseline Run")
    print(f"Model: {args.model}  |  Seed: {args.seed}")
    print(f"Tasks: {list(TASKS.keys())}")

    all_results = []
    for task_id in TASKS:
        result = run_task(client, task_id, args.model, args.seed, args.verbose)
        all_results.append(result)

    # Summary table
    print(f"\n{'='*60}")
    print("  BASELINE RESULTS SUMMARY")
    print(f"{'='*60}")
    print(f"  {'Task':<30} {'Difficulty':<10} {'Score':>8}")
    print(f"  {'-'*50}")
    for r in all_results:
        print(f"  {r['task_name']:<30} {r['difficulty']:<10} {r['mean_score']:>8.4f}")

    overall = sum(r["mean_score"] for r in all_results) / len(all_results)
    print(f"  {'-'*50}")
    print(f"  {'OVERALL':<30} {'':10} {overall:>8.4f}")

    # Save results
    with open(args.output, "w") as f:
        json.dump({"model": args.model, "seed": args.seed, "results": all_results, "overall": overall}, f, indent=2)
    print(f"\n  Results saved to: {args.output}")


if __name__ == "__main__":
    main()
