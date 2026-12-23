from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from app.services.supabase_client import get_supabase
from app.services.auth import get_current_user_id

router = APIRouter()


@router.delete("/challenges/{challenge_id}")
def delete_challenge(
    challenge_id: UUID,
    user_id: str = Depends(get_current_user_id)
):
    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .delete()
            .eq("id", str(challenge_id))
            .eq("creator_id", user_id)
            .execute()
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to delete challenge"
        )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Challenge not found"
        )

    return {"message": "Challenge deleted successfully"}