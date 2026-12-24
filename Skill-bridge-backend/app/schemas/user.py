"""
SkillBridge AI - User Schemas

Safe representations of user accounts and admin update payloads.
Password hashes and internal security fields are never exposed.
"""

from __future__ import annotations

from datetime import datetime

from pydantic import EmailStr, Field

from app.core.constants import UserRole, UserStatus
from app.schemas.common import (
    ObjectIdStr,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)


class UserResponse(ResponseModel, TimestampMixin):
    """Client-safe user account response."""

    id: ObjectIdStr
    email: EmailStr
    role: UserRole
    status: UserStatus
    is_email_verified: bool = False
    last_login_at: datetime | None = None


class UserStatusUpdateRequest(StrictRequestModel):
    """Admin-only payload to update account status."""

    status: UserStatus


class UserRoleUpdateRequest(StrictRequestModel):
    """Admin-only payload to update account role."""

    role: UserRole


class UserListFilters(StrictRequestModel):
    """Query filter model for listing user accounts."""

    role: UserRole | None = None
    status: UserStatus | None = None
    search: str | None = Field(default=None, max_length=150)
