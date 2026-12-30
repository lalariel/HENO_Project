from fastapi import APIRouter, Depends, HTTPException
from app.services.supabase_client import get_supabase
from app.services.auth import get_current_user_id

router = APIRouter()


@router.get("/challenges")
def get_challenges(
    user_id: str = Depends(get_current_user_id)
):
    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .select("*")
            .eq("creator_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch challenges"
        )

    return result.data

@router.get("/challenges/published")
def get_published_challenges(
    user_id: str = Depends(get_current_user_id)
):
    try:
        supabase = get_supabase()

        result = (
            supabase.table("challenges")
            .select("*")
            .eq("status", "published")
            .or_(
                f"challenge_type.eq.public,creator_id.eq.{user_id}"
            )
            .order("created_at", desc=True)
            .execute()
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch published challenges"
        )

    return result.data
