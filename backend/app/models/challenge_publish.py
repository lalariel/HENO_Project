from pydantic import BaseModel, ConfigDict


class PublishChallengeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plan_approved: bool


class TaskPlanValidationResult(BaseModel):
    is_valid: bool
    task_count: int
    plan_approved: bool
    errors: list[str]
