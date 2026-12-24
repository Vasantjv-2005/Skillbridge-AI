"""
SkillBridge AI - Authentication Schemas

Request and response schemas for registration, login, token refresh,
logout, and password updates.
"""

from __future__ import annotations

from pydantic import EmailStr, Field, field_validator

from app.core.config import settings
from app.core.constants import UserRole, UserStatus
from app.schemas.common import ObjectIdStr, ResponseModel, StrictRequestModel
from app.utils.validators import validate_password_strength


class RegisterRequest(StrictRequestModel):
    """Payload for new user registration."""

    email: EmailStr = Field(max_length=320)
    password: str = Field(min_length=8, max_length=72)
    full_name: str | None = Field(default=None, min_length=1, max_length=150)

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("password")
    @classmethod
    def validate_password_field(cls, value: str) -> str:
        return validate_password_strength(
            value,
            min_length=settings.PASSWORD_MIN_LENGTH,
        )


class LoginRequest(StrictRequestModel):
    """Payload for user authentication."""

    email: EmailStr = Field(max_length=320)
    password: str = Field(min_length=1, max_length=72)

    @field_validator("email")
    @classmethod
    def normalize_email_field(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class RefreshTokenRequest(StrictRequestModel):
    """Payload to exchange a valid refresh token for a new token pair."""

    refresh_token: str = Field(min_length=10, max_length=2048)


class ChangePasswordRequest(StrictRequestModel):
    """Payload for authenticated password changes."""

    current_password: str = Field(min_length=1, max_length=72)
    new_password: str = Field(min_length=8, max_length=72)

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        return validate_password_strength(
            value,
            min_length=settings.PASSWORD_MIN_LENGTH,
        )


class AuthUserSummary(ResponseModel):
    """Publicly safe authenticated user representation."""

    id: ObjectIdStr
    email: EmailStr
    role: UserRole
    status: UserStatus
    is_email_verified: bool = False


class TokenResponse(ResponseModel):
    """Issued JWT token pair with expiry metadata."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = Field(gt=0)
    user: AuthUserSummary | None = None
