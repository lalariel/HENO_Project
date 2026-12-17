from uuid import UUID
from fastapi import APIRouter, HTTPException
from app.services.supabase_client import get_supabase
from app.models.challenge_update import ChallengeUpdate

router = APIRouter()


@router.patch("/challenges/{challenge_id}")
def update_challenge(challenge_id: UUID, challenge: ChallengeUpdate):

    update_data = challenge.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    if None in update_data.values():
        raise HTTPException(
            status_code=422,
            detail="Fields cannot be null"
        )

    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .update(update_data)
            .eq("id", str(challenge_id))
            .execute()
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to update challenge"
        )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Challenge not found"
        )

    return {
        "message": "Challenge updated successfully",
        "challenge": result.data[0]
    }