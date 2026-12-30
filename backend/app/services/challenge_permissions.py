from fastapi import HTTPException


def ensure_can_publish(
    creator_id: str | None,
    user_id: str,
) -> None:
    if not user_id or creator_id != user_id:
        raise HTTPException(
            status_code=403,
            detail="Permission denied",
        )
