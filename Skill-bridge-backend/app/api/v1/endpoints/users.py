"""
SkillBridge AI - User Account Endpoints

Authenticated user lookup and admin-only user lifecycle management.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.constants import UserRole, UserStatus
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.authorization import require_admin
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, PaginatedResponse
from app.schemas.user import (
    UserResponse,
    UserRoleUpdateRequest,
    UserStatusUpdateRequest,
)
from app.services.user_service import UserService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/me",
    response_model=APIResponse[UserResponse],
    summary="Retrieve own user account details",
)
def get_current_account(current_user: CurrentUser = Depends(get_current_user)) -> dict:
    service = UserService(get_database())
    user = service.get_user_by_id(current_user["_id"])
    return {"success": True, "message": "User retrieved.", "data": user}


@router.get(
    "",
    response_model=PaginatedResponse[UserResponse],
    summary="List user accounts (admin only)",
)
def list_users(
    role: UserRole | None = Query(default=None),
    status: UserStatus | None = Query(default=None),
    search: str | None = Query(default=None, max_length=150),
    pagination: PaginationParams = Depends(get_pagination_params),
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = UserService(get_database())
    items, total = service.list_users(
        role=role.value if role else None,
        status=status.value if status else None,
        search=search,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Users retrieved.",
    )


@router.get(
    "/{user_id}",
    response_model=APIResponse[UserResponse],
    summary="Get user account by ID (admin only)",
)
def get_user(
    user_id: str,
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = UserService(get_database())
    user = service.get_user_by_id(user_id)
    return {"success": True, "message": "User retrieved.", "data": user}


@router.patch(
    "/{user_id}/status",
    response_model=APIResponse[UserResponse],
    summary="Update user account status (admin only)",
)
def update_user_status(
    user_id: str,
    payload: UserStatusUpdateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = UserService(get_database())
    user = service.update_user_status(
        target_user_id=user_id,
        status=payload.status,
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "User status updated.", "data": user}


@router.patch(
    "/{user_id}/role",
    response_model=APIResponse[UserResponse],
    summary="Update user account role (admin only)",
)
def update_user_role(
    user_id: str,
    payload: UserRoleUpdateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = UserService(get_database())
    user = service.update_user_role(
        target_user_id=user_id,
        role=payload.role,
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "User role updated.", "data": user}
