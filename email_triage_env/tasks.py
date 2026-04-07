"""Task definitions for EmailTriageEnv."""

from dataclasses import dataclass, field
from typing import Callable

from .models import TaskDifficulty


@dataclass
class TaskDefinition:
    task_id:        str
    name:           str
    difficulty:     TaskDifficulty
    description:    str
    objective:      str
    max_steps:      int
    required_fields: list[str] = field(default_factory=list)
    scoring_weights: dict      = field(default_factory=dict)


TASKS: dict[str, TaskDefinition] = {
    "classify_urgency": TaskDefinition(
        task_id="classify_urgency",
        name="Classify Email Urgency",
        difficulty=TaskDifficulty.easy,
        description=(
            "Read each email and assign it one of five urgency labels: "
            "critical, high, medium, low, or spam. "
            "The grader awards full credit for exact match and partial credit for adjacent labels."
        ),
        objective="For each email, output action.urgency from {critical, high, medium, low, spam}.",
        max_steps=10,
        required_fields=["urgency"],
        scoring_weights={"urgency": 1.0},
    ),
    "route_and_summarize": TaskDefinition(
        task_id="route_and_summarize",
        name="Route & Summarize Email",
        difficulty=TaskDifficulty.medium,
        description=(
            "For each email, determine its urgency, the correct department to route it to, "
            "and write a one-sentence summary capturing the key information. "
            "Departments: sales, support, billing, legal, hr, engineering, marketing, other."
        ),
        objective=(
            "Output action.urgency, action.department, and action.summary. "
            "Summary should be 10–40 words covering the core issue and any deadline."
        ),
        max_steps=10,
        required_fields=["urgency", "department", "summary"],
        scoring_weights={"urgency": 0.3, "department": 0.4, "summary": 0.3},
    ),
    "full_triage": TaskDefinition(
        task_id="full_triage",
        name="Full Email Triage Pipeline",
        difficulty=TaskDifficulty.hard,
        description=(
            "Execute the complete email triage workflow: classify urgency, route to the correct "
            "department, write a concise summary, and draft a professional first-response reply. "
            "All four components are scored and combined into a weighted total."
        ),
        objective=(
            "Output action.urgency, action.department, action.summary, and action.reply. "
            "The reply must be professional, acknowledge the issue, and signal next steps."
        ),
        max_steps=10,
        required_fields=["urgency", "department", "summary", "reply"],
        scoring_weights={"urgency": 0.20, "department": 0.25, "summary": 0.25, "reply": 0.30},
    ),
}
