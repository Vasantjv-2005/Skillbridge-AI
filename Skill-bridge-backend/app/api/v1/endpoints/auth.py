"""
SkillBridge AI - Authentication Endpoints

Provides registration, login, token refresh, logout, password change,
and authenticated identity retrieval.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request, status

from app.core.constants import UserStatus
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.schemas.auth import (
    AuthUserSummary,
    ChangePasswordRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    TokenResponse,
)
from app.schemas.common import APIResponse, MessageResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _client_ip(request: Request) -> str | None:
    return request.client.host if request.client else None


@router.post(
    "/register",
    response_model=APIResponse[TokenResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
def register(payload: RegisterRequest, request: Request) -> dict:
    service = AuthService(get_database())
    tokens = service.register(
        email=payload.email,
        password=payload.password,
        full_name=payload.full_name,
        ip_address=_client_ip(request),
    )
    return {
        "success": True,
        "message": "Account registered successfully.",
        "data": tokens,
    }


@router.post(
    "/login",
    response_model=APIResponse[TokenResponse],
    summary="Authenticate and obtain JWT tokens",
)
def login(payload: LoginRequest, request: Request) -> dict:
    service = AuthService(get_database())
    tokens = service.login(
        email=payload.email,
        password=payload.password,
        ip_address=_client_ip(request),
    )
    return {
        "success": True,
        "message": "Login successful.",
        "data": tokens,
    }


@router.post(
    "/refresh",
    response_model=APIResponse[TokenResponse],
    summary="Refresh access and refresh tokens",
)
def refresh(payload: RefreshTokenRequest, request: Request) -> dict:
    service = AuthService(get_database())
    tokens = service.refresh_tokens(
        refresh_token=payload.refresh_token,
        ip_address=_client_ip(request),
    )
    return {
        "success": True,
        "message": "Tokens refreshed successfully.",
        "data": tokens,
    }


@router.post(
    "/logout",
    response_model=APIResponse[MessageResponse],
    summary="Logout and invalidate existing tokens",
)
def logout(
    request: Request,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = AuthService(get_database())
    result = service.logout(
        user_id=current_user["_id"],
        ip_address=_client_ip(request),
    )
    return {
        "success": True,
        "message": result["message"],
        "data": result,
    }


@router.post(
    "/change-password",
    response_model=APIResponse[MessageResponse],
    summary="Change authenticated user's password",
)
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = AuthService(get_database())
    result = service.change_password(
        user_id=current_user["_id"],
        current_password=payload.current_password,
        new_password=payload.new_password,
        ip_address=_client_ip(request),
    )
    return {
        "success": True,
        "message": result["message"],
        "data": result,
    }


@router.get(
    "/me",
    response_model=APIResponse[AuthUserSummary],
    summary="Get authenticated user identity",
)
def get_me(current_user: CurrentUser = Depends(get_current_user)) -> dict:
    return {
        "success": True,
        "message": "Authenticated user retrieved.",
        "data": {
            "id": str(current_user["_id"]),
            "email": current_user["email"],
            "role": current_user["role"],
            "status": current_user.get("status", UserStatus.ACTIVE.value),
            "is_email_verified": bool(current_user.get("is_email_verified", False)),
        },
    }
