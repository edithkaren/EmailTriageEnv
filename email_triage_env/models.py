"""Typed Pydantic models for the EmailTriageEnv OpenEnv interface."""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, field_validator


# ─── Enumerations ───────────────────────────────────────────────────────────

class UrgencyLabel(str, Enum):
    critical   = "critical"
    high       = "high"
    medium     = "medium"
    low        = "low"
    spam       = "spam"


class DepartmentLabel(str, Enum):
    sales      = "sales"
    support    = "support"
    billing    = "billing"
    legal      = "legal"
    hr         = "hr"
    engineering = "engineering"
    marketing  = "marketing"
    other      = "other"


class TaskDifficulty(str, Enum):
    easy   = "easy"
    medium = "medium"
    hard   = "hard"


# ─── Email domain model ──────────────────────────────────────────────────────

class Email(BaseModel):
    email_id:  str = Field(..., description="Unique email identifier")
    sender:    str = Field(..., description="Sender email address")
    subject:   str = Field(..., description="Email subject line")
    body:      str = Field(..., description="Full email body")
    timestamp: str = Field(..., description="ISO-8601 receive timestamp")
    thread_id: Optional[str] = Field(None, description="Thread this email belongs to")
    attachments: List[str] = Field(default_factory=list, description="Attachment filenames")


# ─── Observation ────────────────────────────────────────────────────────────

class Observation(BaseModel):
    """What the agent sees at each step."""
    task_id:          str   = Field(..., description="Active task identifier")
    task_description: str   = Field(..., description="Natural-language task objective")
    step:             int   = Field(..., description="Current step index (0-indexed)")
    max_steps:        int   = Field(..., description="Maximum allowed steps")
    email:            Email = Field(..., description="Current email to process")
    inbox_remaining:  int   = Field(..., description="Emails still in inbox")
    cumulative_reward: float = Field(0.0, description="Reward accumulated so far")
    info:             Dict[str, Any] = Field(default_factory=dict)


# ─── Action ─────────────────────────────────────────────────────────────────

class Action(BaseModel):
    """Action the agent submits for the current email."""
    urgency:   Optional[UrgencyLabel]    = Field(None, description="Urgency classification")
    department: Optional[DepartmentLabel] = Field(None, description="Routing department")
    summary:   Optional[str]             = Field(None, description="One-sentence summary")
    reply:     Optional[str]             = Field(None, description="Draft reply text")
    skip:      bool                      = Field(False, description="Skip this email without action")
    metadata:  Dict[str, Any]            = Field(default_factory=dict, description="Extra fields")

    @field_validator("summary")
    @classmethod
    def summary_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v.strip()) == 0:
            raise ValueError("summary must not be empty string")
        return v


# ─── Reward ─────────────────────────────────────────────────────────────────

class Reward(BaseModel):
    """Per-step reward breakdown."""
    total:        float = Field(..., description="Aggregate reward for this step (0.0-1.0)")
    urgency_score: float = Field(0.0, description="Score for urgency classification")
    routing_score: float = Field(0.0, description="Score for department routing")
    summary_score: float = Field(0.0, description="Score for summary quality")
    reply_score:   float = Field(0.0, description="Score for reply quality")
    penalty:       float = Field(0.0, description="Penalty applied (negative contribution)")
    breakdown:     Dict[str, Any] = Field(default_factory=dict)


# ─── Step result ─────────────────────────────────────────────────────────────

class StepResult(BaseModel):
    observation: Observation
    reward:      Reward
    done:        bool
    info:        Dict[str, Any] = Field(default_factory=dict)
