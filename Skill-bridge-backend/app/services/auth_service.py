"""
SkillBridge AI - Authentication Service

Handles user registration, login, token refresh, logout (session invalidation
via token_version rotation), and password changes.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.config import settings
from app.core.constants import AuditAction, UserRole, UserStatus
from app.core.exceptions import (
    AuthenticationException,
    BusinessValidationException,
    InvalidCredentialsException,
    InvalidTokenException,
    ResourceAlreadyExistsException,
    ResourceNotFoundException,
)
from app.core.security import (
    JWT_SUBJECT_CLAIM,
    JWT_TOKEN_VERSION_CLAIM,
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    hash_password,
    verify_password,
)
from app.repositories.profile_repository import ProfileRepository
from app.repositories.user_repository import UserRepository
from app.services.audit_service import AuditService

logger = logging.getLogger(__name__)


def _serialize_auth_user(user_doc: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": str(user_doc["_id"]),
        "email": user_doc["email"],
        "role": user_doc["role"],
        "status": user_doc["status"],
        "is_email_verified": bool(user_doc.get("is_email_verified", False)),
    }


def _issue_token_pair(user_doc: dict[str, Any]) -> dict[str, Any]:
    user_id = str(user_doc["_id"])
    token_version = int(user_doc.get("token_version", 0))
    return {
        "access_token": create_access_token(
            subject=user_id,
            token_version=token_version,
        ),
        "refresh_token": create_refresh_token(
            subject=user_id,
            token_version=token_version,
        ),
        "token_type": "bearer",
        "expires_in": settings.access_token_expiry_seconds,
        "user": _serialize_auth_user(user_doc),
    }


class AuthService:
    """Authentication and session lifecycle service."""

    def __init__(self, database: Database) -> None:
        self.users = UserRepository(database)
        self.profiles = ProfileRepository(database)
        self.audit = AuditService(database)

    def register(
        self,
        *,
        email: str,
        password: str,
        full_name: str | None = None,
        ip_address: str | None = None,
    ) -> dict[str, Any]:
        """Register a new active user account and create an initial profile."""
        normalized_email = email.strip().lower()
        existing = self.users.find_by_email(normalized_email)
        if existing is not None:
            raise ResourceAlreadyExistsException(
                "User",
                message="An account with this email address already exists.",
            )

        password_hash = hash_password(password)
        user_doc = self.users.create_user(
            email=normalized_email,
            password_hash=password_hash,
            role=UserRole.USER.value,
            status=UserStatus.ACTIVE.value,
            is_email_verified=False,
        )

        if full_name:
            self.profiles.upsert_by_user_id(
                user_doc["_id"],
                {"full_name": full_name.strip()},
            )

        self.audit.record(
            AuditAction.USER_REGISTERED,
            resource_type="user",
            actor_id=user_doc["_id"],
            resource_id=str(user_doc["_id"]),
            ip_address=ip_address,
        )
        logger.info("User account registered: user_id=%s", str(user_doc["_id"]))
        return _issue_token_pair(user_doc)

    def login(
        self,
        *,
        email: str,
        password: str,
        ip_address: str | None = None,
    ) -> dict[str, Any]:
        """Authenticate a user and issue access/refresh tokens."""
        normalized_email = email.strip().lower()
        user_doc = self.users.find_by_email(
            normalized_email,
            include_password_hash=True,
        )
        if user_doc is None:
            raise InvalidCredentialsException()

        stored_hash = user_doc.get("password_hash", "")
        if not verify_password(password, stored_hash):
            raise InvalidCredentialsException()

        if user_doc.get("status") != UserStatus.ACTIVE.value:
            raise AuthenticationException(
                message="This account is not active."
            )

        user_doc.pop("password_hash", None)
        updated = self.users.record_login(user_doc["_id"]) or user_doc

        self.audit.record(
            AuditAction.USER_LOGIN,
            resource_type="user",
            actor_id=updated["_id"],
            resource_id=str(updated["_id"]),
            ip_address=ip_address,
        )
        return _issue_token_pair(updated)

    def refresh_tokens(
        self,
        *,
        refresh_token: str,
        ip_address: str | None = None,
    ) -> dict[str, Any]:
        """Validate a refresh token and issue a fresh token pair."""
        payload = decode_refresh_token(refresh_token)
        subject = payload.get(JWT_SUBJECT_CLAIM)
        if not isinstance(subject, str) or not ObjectId.is_valid(subject):
            raise InvalidTokenException()

        user_doc = self.users.find_safe_by_id(subject)
        if user_doc is None:
            raise AuthenticationException(message="The account does not exist.")

        if user_doc.get("status") != UserStatus.ACTIVE.value:
            raise AuthenticationException(message="This account is not active.")

        expected_version = int(user_doc.get("token_version", 0))
        token_version = payload.get(JWT_TOKEN_VERSION_CLAIM)
        if token_version is not None and token_version != expected_version:
            raise InvalidTokenException()

        self.audit.record(
            AuditAction.TOKEN_REFRESHED,
            resource_type="user",
            actor_id=user_doc["_id"],
            resource_id=str(user_doc["_id"]),
            ip_address=ip_address,
        )
        return _issue_token_pair(user_doc)

    def logout(
        self,
        *,
        user_id: str | ObjectId,
        ip_address: str | None = None,
    ) -> dict[str, str]:
        """
        Invalidate all previously issued JWTs for the user by incrementing
        their persisted `token_version` counter.
        """
        updated = self.users.increment_token_version(user_id)
        if updated is None:
            raise ResourceNotFoundException("User")

        self.audit.record(
            AuditAction.USER_LOGOUT,
            resource_type="user",
            actor_id=updated["_id"],
            resource_id=str(updated["_id"]),
            ip_address=ip_address,
        )
        return {"message": "Logged out successfully. Existing tokens have been invalidated."}

    def change_password(
        self,
        *,
        user_id: str | ObjectId,
        current_password: str,
        new_password: str,
        ip_address: str | None = None,
    ) -> dict[str, str]:
        """Change password after verifying current credentials and rotate tokens."""
        if current_password == new_password:
            raise BusinessValidationException(
                "New password must differ from the current password."
            )

        user_doc = self.users.find_by_id(user_id)
        if user_doc is None:
            raise ResourceNotFoundException("User")

        if not verify_password(current_password, user_doc.get("password_hash", "")):
            raise InvalidCredentialsException()

        new_hash = hash_password(new_password)
        self.users.update_password_hash(user_id, new_hash)

        self.audit.record(
            AuditAction.PASSWORD_CHANGED,
            resource_type="user",
            actor_id=user_doc["_id"],
            resource_id=str(user_doc["_id"]),
            ip_address=ip_address,
        )
        return {"message": "Password updated successfully. Please sign in again."}
