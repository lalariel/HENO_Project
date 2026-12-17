from uuid import UUID
from fastapi import APIRouter, HTTPException
from app.services.supabase_client import get_supabase

router = APIRouter()


@router.get("/challenges")
def get_challenges():
    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch challenges"
        )

    return result.data


@router.delete("/challenges/{challenge_id}")
def delete_challenge(challenge_id: UUID):
    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .delete()
            .eq("id", str(challenge_id))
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