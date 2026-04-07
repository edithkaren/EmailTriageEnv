"""FastAPI REST server exposing EmailTriageEnv via HTTP.

Endpoints
---------
POST /reset             - start new episode, returns Observation
POST /step              - submit Action, returns StepResult
GET  /state             - returns current state dict
GET  /tasks             - list all task definitions
GET  /tasks/{task_id}   - single task definition
GET  /health            - liveness check
"""

from __future__ import annotations

import os
from typing import Any, Dict

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .env import EmailTriageEnv
from .models import Action, Observation, StepResult
from .tasks import TASKS

app = FastAPI(
    title="EmailTriageEnv API",
    description="OpenEnv-compliant email triage environment. Real-world task: classify, route, summarize, and reply to emails.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Single shared env instance (demo; production would be per-session)
_env: Dict[str, EmailTriageEnv] = {}


def _get_env(task_id: str) -> EmailTriageEnv:
    if task_id not in _env:
        _env[task_id] = EmailTriageEnv(task_id=task_id)
    return _env[task_id]


class ResetRequest(BaseModel):
    task_id: str = "classify_urgency"


class StepRequest(BaseModel):
    task_id: str = "classify_urgency"
    action: Action


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "version": "1.0.0"}


@app.post("/reset", response_model=Observation)
def reset(req: ResetRequest) -> Observation:
    if req.task_id not in TASKS:
        raise HTTPException(status_code=400, detail=f"Unknown task_id: {req.task_id}")
    env = _get_env(req.task_id)
    return env.reset()


@app.post("/step", response_model=StepResult)
def step(req: StepRequest) -> StepResult:
    if req.task_id not in TASKS:
        raise HTTPException(status_code=400, detail=f"Unknown task_id: {req.task_id}")
    env = _get_env(req.task_id)
    return env.step(req.action)


@app.get("/state")
def state(task_id: str = Query("classify_urgency")) -> Dict[str, Any]:
    if task_id not in TASKS:
        raise HTTPException(status_code=400, detail=f"Unknown task_id: {task_id}")
    env = _get_env(task_id)
    return env.state()


@app.get("/tasks")
def list_tasks() -> list:
    return [
        {
            "task_id": t.task_id,
            "name": t.name,
            "difficulty": t.difficulty.value,
            "description": t.description,
            "objective": t.objective,
            "max_steps": t.max_steps,
            "required_fields": t.required_fields,
            "scoring_weights": t.scoring_weights,
        }
        for t in TASKS.values()
    ]


@app.get("/tasks/{task_id}")
def get_task(task_id: str) -> dict:
    if task_id not in TASKS:
        raise HTTPException(status_code=404, detail=f"Task not found: {task_id}")
    t = TASKS[task_id]
    return {
        "task_id": t.task_id,
        "name": t.name,
        "difficulty": t.difficulty.value,
        "description": t.description,
        "objective": t.objective,
        "max_steps": t.max_steps,
        "required_fields": t.required_fields,
        "scoring_weights": t.scoring_weights,
    }
