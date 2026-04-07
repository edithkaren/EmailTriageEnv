"""Deterministic graders for each task.

Each grader takes an Action and the email's ground truth dict and returns
a Reward with partial-credit breakdown.
"""

from __future__ import annotations

from typing import Any, Dict, List

from .models import Action, Reward, UrgencyLabel, DepartmentLabel

# ─── Utilities ───────────────────────────────────────────────────────────────

_URGENCY_ADJACENT: Dict[str, List[str]] = {
    "critical": ["critical", "high"],
    "high":     ["high", "critical", "medium"],
    "medium":   ["medium", "high", "low"],
    "low":      ["low", "medium"],
    "spam":     ["spam"],
}

_DEPT_ADJACENT: Dict[str, List[str]] = {
    "engineering": ["engineering", "support"],
    "support":     ["support", "engineering"],
    "billing":     ["billing", "sales"],
    "sales":       ["sales", "billing", "marketing"],
    "legal":       ["legal"],
    "hr":          ["hr"],
    "marketing":   ["marketing", "sales"],
    "other":       ["other"],
}


def _urgency_score(pred: str | None, truth: str) -> float:
    if pred is None:
        return 0.0
    if pred == truth:
        return 1.0
    if pred in _URGENCY_ADJACENT.get(truth, []):
        return 0.4
    return 0.0


def _dept_score(pred: str | None, truth: str) -> float:
    if pred is None:
        return 0.0
    if pred == truth:
        return 1.0
    if pred in _DEPT_ADJACENT.get(truth, []):
        return 0.4
    return 0.0


def _summary_score(summary: str | None, gt_summary: str) -> float:
    """Keyword-overlap heuristic for summary quality."""
    if not summary:
        return 0.0
    summary_lower = summary.lower()
    gt_words = set(gt_summary.lower().split())
    stopwords = {"a", "an", "the", "is", "in", "to", "for", "and", "of", "that", "with"}
    keywords = gt_words - stopwords
    if not keywords:
        return 0.5
    matches = sum(1 for w in keywords if w in summary_lower)
    overlap = matches / len(keywords)
    length_ok = 10 <= len(summary.split()) <= 40
    score = 0.7 * overlap + 0.3 * float(length_ok)
    return round(min(1.0, score), 4)


def _reply_score(reply: str | None, keywords: List[str]) -> float:
    """Checks that the reply is non-empty and contains expected signal words."""
    if not reply or len(reply.strip()) < 20:
        return 0.0
    if not keywords:
        # spam case — no reply expected
        return 1.0 if (not reply or len(reply.strip()) == 0) else 0.3
    reply_lower = reply.lower()
    hits = sum(1 for kw in keywords if kw in reply_lower)
    coverage = hits / len(keywords)
    professionalism = 0.3 if any(p in reply_lower for p in ["dear", "hello", "hi", "thank"]) else 0.0
    score = 0.7 * coverage + professionalism
    return round(min(1.0, score), 4)


def _skip_penalty(action: Action) -> float:
    return -0.5 if action.skip else 0.0


# ─── Task-level graders ───────────────────────────────────────────────────────

def grade_easy(action: Action, ground_truth: dict) -> Reward:
    """Task 1 (easy): classify urgency only."""
    if action.skip:
        return Reward(total=-0.5, penalty=-0.5, breakdown={"reason": "skipped"})

    u_score = _urgency_score(
        action.urgency.value if action.urgency else None,
        ground_truth["urgency"]
    )
    total = round(u_score, 4)
    return Reward(
        total=total,
        urgency_score=u_score,
        breakdown={
            "predicted_urgency": action.urgency,
            "true_urgency": ground_truth["urgency"],
        },
    )


def grade_medium(action: Action, ground_truth: dict) -> Reward:
    """Task 2 (medium): classify urgency + route to department + write summary."""
    if action.skip:
        return Reward(total=-0.5, penalty=-0.5, breakdown={"reason": "skipped"})

    u_score = _urgency_score(
        action.urgency.value if action.urgency else None,
        ground_truth["urgency"]
    )
    d_score = _dept_score(
        action.department.value if action.department else None,
        ground_truth["department"]
    )
    s_score = _summary_score(action.summary, ground_truth["summary"])

    # Weighted: urgency 30%, routing 40%, summary 30%
    total = round(0.3 * u_score + 0.4 * d_score + 0.3 * s_score, 4)
    return Reward(
        total=total,
        urgency_score=u_score,
        routing_score=d_score,
        summary_score=s_score,
        breakdown={
            "predicted_urgency": action.urgency,
            "true_urgency": ground_truth["urgency"],
            "predicted_dept": action.department,
            "true_dept": ground_truth["department"],
        },
    )


def grade_hard(action: Action, ground_truth: dict) -> Reward:
    """Task 3 (hard): full triage — urgency + routing + summary + draft reply."""
    if action.skip:
        return Reward(total=-0.5, penalty=-0.5, breakdown={"reason": "skipped"})

    u_score = _urgency_score(
        action.urgency.value if action.urgency else None,
        ground_truth["urgency"]
    )
    d_score = _dept_score(
        action.department.value if action.department else None,
        ground_truth["department"]
    )
    s_score = _summary_score(action.summary, ground_truth["summary"])
    r_score = _reply_score(action.reply, ground_truth.get("reply_keywords", []))

    # Weighted: urgency 20%, routing 25%, summary 25%, reply 30%
    total = round(0.20 * u_score + 0.25 * d_score + 0.25 * s_score + 0.30 * r_score, 4)
    return Reward(
        total=total,
        urgency_score=u_score,
        routing_score=d_score,
        summary_score=s_score,
        reply_score=r_score,
        breakdown={
            "predicted_urgency": action.urgency,
            "true_urgency": ground_truth["urgency"],
            "predicted_dept": action.department,
            "true_dept": ground_truth["department"],
            "reply_keywords": ground_truth.get("reply_keywords", []),
        },
    )


GRADERS = {
    "classify_urgency": grade_easy,
    "route_and_summarize": grade_medium,
    "full_triage": grade_hard,
}
