from enum import StrEnum


class ChallengeStatus(StrEnum):
    DRAFT = "draft"
    PUBLISHED = "published"


ALLOWED_TRANSITIONS = {
    ChallengeStatus.DRAFT: frozenset({ChallengeStatus.PUBLISHED}),
    ChallengeStatus.PUBLISHED: frozenset(),
}


def can_transition(
    current: str,
    target: str,
) -> bool:
    return target in ALLOWED_TRANSITIONS.get(current, frozenset())
