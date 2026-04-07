"""EmailTriageEnv - OpenEnv-compliant email triage environment."""

from .env import EmailTriageEnv
from .models import Observation, Action, Reward, StepResult

__all__ = ["EmailTriageEnv", "Observation", "Action", "Reward", "StepResult"]
__version__ = "1.0.0"
