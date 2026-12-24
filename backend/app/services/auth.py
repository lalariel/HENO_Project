from fastapi import Depends, HTTPException
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)
from supabase_auth.errors import AuthApiError

from app.services.supabase_client import get_supabase


security = HTTPBearer(auto_error=False)


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials | None
    = Depends(security),
) -> str:

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    try:
        supabase = get_supabase()
        response = supabase.auth.get_user(token)

    except AuthApiError as error:
        if error.status in (400, 401, 403):
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired access token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable",
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable",
        )

    if response is None or response.user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return str(response.user.id)