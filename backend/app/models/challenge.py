from pydantic import BaseModel, Field


class ChallengeCreate(BaseModel):
    name: str = Field(min_length=1)
    description: str | None = None
    goal: str | None = None