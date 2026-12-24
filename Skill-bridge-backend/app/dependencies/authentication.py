
"""
SkillBridge AI - Authentication Dependencies

Provides JWT bearer authentication and current-user resolution.

This module uses synchronous PyMongo operations. FastAPI executes
synchronous dependencies in its worker thread pool.
"""

from __future__ import annotations

import logging
from typing import Any

from bson import ObjectId
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.errors import PyMongoError

from app.core.constants import UserStatus
from app.core.exceptions import (
    AuthenticationException,
    DatabaseException,
    InvalidTokenException,
)
from app.core.security import (
    JWT_SUBJECT_CLAIM,
    JWT_TOKEN_VERSION_CLAIM,
    decode_access_token,
)
from app.database.collections import CollectionName
from app.database.mongodb import get_database

logger = logging.getLogger(__name__)

bearer_scheme = HTTPBearer(
    auto_error=False,
    scheme_name="JWT Authentication",
)


def _decode_access_token(token: str) -> dict[str, Any]:
    """
    Decode and validate an access token using the centralized security module.

    Expected JWT claims:
        sub: MongoDB user ObjectId as a string.
        type: access.
        jti, iat, exp: standard token claims.
        tv: optional token version for logout/invalidation support.
    """
    payload = decode_access_token(token)

    subject = payload.get(JWT_SUBJECT_CLAIM)

    if not isinstance(subject, str) or not ObjectId.is_valid(subject):
        raise InvalidTokenException()

    return payload


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
) -> dict[str, Any]:
    """
    Resolve the authenticated user from the access token.

    Returns:
        The user's MongoDB document without password_hash.

    Raises:
        AuthenticationException: If credentials are missing or invalid.
        ExpiredTokenException: If the token has expired.
        InvalidTokenException: If the token is invalid or revoked.
        DatabaseException: If MongoDB cannot retrieve the user.
    """
    if credentials is None:
        raise AuthenticationException(
            message="Bearer authentication credentials are required."
        )

    if credentials.scheme.lower() != "bearer":
        raise AuthenticationException(
            message="Unsupported authentication scheme."
        )

    payload = _decode_access_token(credentials.credentials)
    user_id = ObjectId(payload[JWT_SUBJECT_CLAIM])

    try:
        database = get_database()

        user = database[
            CollectionName.USERS.value
        ].find_one(
            {"_id": user_id},
            {
                "password_hash": 0,
            },
        )

    except PyMongoError as exc:
        logger.exception("Failed to retrieve authenticated user.")

        raise DatabaseException(
            message="Unable to verify the authenticated user."
        ) from exc

    except RuntimeError as exc:
        logger.exception("MongoDB is unavailable during authentication.")

        raise DatabaseException(
            message="Authentication service is temporarily unavailable."
        ) from exc

    if user is None:
        raise AuthenticationException(
            message="The authenticated user does not exist."
        )

    # Validate token_version so logout/password change invalidates old JWTs.
    user_token_version = int(user.get("token_version", 0))
    token_version = payload.get(JWT_TOKEN_VERSION_CLAIM)
    if token_version is not None and token_version != user_token_version:
        raise InvalidTokenException()

    status = user.get("status")

    if status != UserStatus.ACTIVE.value:
        raise AuthenticationException(
            message="This account is not active."
        )

    return user


def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
) -> dict[str, Any] | None:
    """
    Resolve an optional authenticated user.

    Returns None when no bearer credentials are provided.
    Invalid supplied credentials still result in an authentication error.
    """
    if credentials is None:
        return None

    return get_current_user(credentials)


CurrentUser = dict[str, Any]
OptionalCurrentUser = dict[str, Any] | None

__all__ = [
    "CurrentUser",
    "OptionalCurrentUser",
    "bearer_scheme",
    "get_current_user",
    "get_optional_current_user",
]
