from pydantic import BaseModel, ConfigDict


class ChallengeUpdate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        str_min_length=1
    )

    name: str | None = None
    description: str | None = None
    goal: str | None = None