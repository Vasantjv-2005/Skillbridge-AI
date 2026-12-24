
"""
SkillBridge AI - Security Module

Provides password hashing, password verification, and JWT authentication.

Security features:
- bcrypt password hashing.
- Constant-time password verification through bcrypt.
- JWT access and refresh tokens.
- Token expiration and signature verification.
- Explicit token-type validation.
- Unique JWT identifiers.
- No hardcoded secrets.

Never log passwords, password hashes, or authentication tokens.
"""

import secrets
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any, Literal

import bcrypt
import jwt
from jwt.exceptions import ExpiredSignatureError, InvalidTokenError

from app.core.config import settings
from app.core.exceptions import (
    ExpiredTokenException,
    InvalidTokenException,
)

# ============================================================================
# Password security
# ============================================================================

BCRYPT_ROUNDS = 12
BCRYPT_MAX_PASSWORD_BYTES = 72


def _validate_password(password: str) -> bytes:
    """
    Validate and encode a password for bcrypt.

    bcrypt processes at most 72 password bytes. Rejecting longer
    passwords prevents silent truncation and ambiguous verification.
    """

    if not isinstance(password, str):
        raise ValueError("Password must be a string.")

    if not password:
        raise ValueError("Password cannot be empty.")

    encoded_password = password.encode("utf-8")

    if len(encoded_password) > BCRYPT_MAX_PASSWORD_BYTES:
        raise ValueError(
            "Password cannot exceed 72 UTF-8 bytes."
        )

    return encoded_password


def hash_password(password: str) -> str:
    """
    Generate a secure bcrypt password hash.

    The resulting hash includes its salt and algorithm parameters.
    Store this hash, never the original password.
    """

    password_bytes = _validate_password(password)

    salt = bcrypt.gensalt(rounds=BCRYPT_ROUNDS)

    password_hash = bcrypt.hashpw(
        password_bytes,
        salt,
    )

    return password_hash.decode("utf-8")


def verify_password(
    plain_password: str,
    hashed_password: str,
) -> bool:
    """
    Verify a plain-text password against a stored bcrypt hash.

    Returns False for invalid input or malformed stored hashes.
    """

    try:
        password_bytes = _validate_password(plain_password)

        if not isinstance(hashed_password, str):
            return False

        stored_hash = hashed_password.encode("ascii")

        if not stored_hash.startswith(
            (b"$2a$", b"$2b$", b"$2y$")
        ):
            return False

        return bcrypt.checkpw(
            password_bytes,
            stored_hash,
        )

    except (ValueError, TypeError, UnicodeEncodeError):
        return False


# ============================================================================
# JWT configuration
# ============================================================================

JWT_ALGORITHM = settings.JWT_ALGORITHM

ACCESS_TOKEN_TYPE = "access"
REFRESH_TOKEN_TYPE = "refresh"

JWT_ISSUED_AT_CLAIM = "iat"
JWT_EXPIRES_AT_CLAIM = "exp"
JWT_SUBJECT_CLAIM = "sub"
JWT_TOKEN_ID_CLAIM = "jti"
JWT_TOKEN_TYPE_CLAIM = "type"
JWT_TOKEN_VERSION_CLAIM = "tv"


def _get_jwt_secret() -> str:
    """Retrieve the configured JWT signing secret."""

    return settings.JWT_SECRET_KEY.get_secret_value()


# ============================================================================
# Token creation
# ============================================================================

def _create_token(
    *,
    subject: str,
    token_type: Literal["access", "refresh"],
    expires_delta: timedelta,
    token_version: int = 0,
) -> str:
    """
    Create a signed JWT with standard authentication claims.

    The subject must be a stable, non-sensitive user identifier,
    such as the MongoDB user's string ID.
    """

    if not isinstance(subject, str) or not subject.strip():
        raise ValueError("JWT subject must be a non-empty string.")

    if expires_delta.total_seconds() <= 0:
        raise ValueError("Token lifetime must be positive.")

    if not isinstance(token_version, int) or isinstance(token_version, bool) or token_version < 0:
        raise ValueError("token_version must be a non-negative integer.")

    if not isinstance(token_version, int) or isinstance(token_version, bool) or token_version < 0:
        raise ValueError("token_version must be a non-negative integer.")

    issued_at = datetime.now(UTC)
    expires_at = issued_at + expires_delta

    payload: dict[str, Any] = {
        JWT_SUBJECT_CLAIM: subject,
        JWT_ISSUED_AT_CLAIM: issued_at,
        JWT_EXPIRES_AT_CLAIM: expires_at,
        JWT_TOKEN_ID_CLAIM: str(uuid.uuid4()),
        JWT_TOKEN_TYPE_CLAIM: token_type,
        JWT_TOKEN_VERSION_CLAIM: token_version,
    }

    return jwt.encode(
        payload,
        _get_jwt_secret(),
        algorithm=JWT_ALGORITHM,
    )


def create_access_token(
    subject: str,
    expires_delta: timedelta | None = None,
    token_version: int = 0,
) -> str:
    """
    Create a short-lived access token.

    Uses ACCESS_TOKEN_EXPIRE_MINUTES when no custom lifetime
    is provided.
    """

    lifetime = expires_delta or timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    return _create_token(
        subject=subject,
        token_type=ACCESS_TOKEN_TYPE,
        expires_delta=lifetime,
        token_version=token_version,
    )


def create_refresh_token(
    subject: str,
    expires_delta: timedelta | None = None,
    token_version: int = 0,
) -> str:
    """
    Create a longer-lived refresh token.

    Uses REFRESH_TOKEN_EXPIRE_DAYS when no custom lifetime
    is provided.
    """

    lifetime = expires_delta or timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )

    return _create_token(
        subject=subject,
        token_type=REFRESH_TOKEN_TYPE,
        expires_delta=lifetime,
        token_version=token_version,
    )


# ============================================================================
# Token verification
# ============================================================================

def decode_token(token: str) -> dict[str, Any]:
    """
    Verify and decode a JWT.

    Checks:
    - Token signature.
    - Configured signing algorithm.
    - Token expiration.
    - Required claims.
    - Subject and token identifier.
    - Recognized token type.

    Raises:
        ExpiredTokenException: When the token has expired.
        InvalidTokenException: When the token is invalid.
    """

    if not isinstance(token, str) or not token.strip():
        raise InvalidTokenException()

    try:
        payload = jwt.decode(
            token,
            _get_jwt_secret(),
            algorithms=[JWT_ALGORITHM],
            options={
                "require": [
                    JWT_SUBJECT_CLAIM,
                    JWT_ISSUED_AT_CLAIM,
                    JWT_EXPIRES_AT_CLAIM,
                    JWT_TOKEN_ID_CLAIM,
                    JWT_TOKEN_TYPE_CLAIM,
                ],
                "verify_signature": True,
                "verify_exp": True,
                "verify_iat": True,
            },
        )

        subject = payload.get(JWT_SUBJECT_CLAIM)
        token_id = payload.get(JWT_TOKEN_ID_CLAIM)
        token_type = payload.get(JWT_TOKEN_TYPE_CLAIM)

        if (
            not isinstance(subject, str)
            or not subject.strip()
            or not isinstance(token_id, str)
            or not token_id.strip()
            or token_type not in {
                ACCESS_TOKEN_TYPE,
                REFRESH_TOKEN_TYPE,
            }
        ):
            raise InvalidTokenException()

        return payload

    except ExpiredSignatureError as exc:
        raise ExpiredTokenException() from exc

    except InvalidTokenException:
        raise

    except InvalidTokenError as exc:
        raise InvalidTokenException() from exc


# ============================================================================
# Token-type validation
# ============================================================================

def decode_access_token(token: str) -> dict[str, Any]:
    """
    Decode a token and require access-token privileges.

    Refresh tokens cannot be used as access tokens.
    """

    payload = decode_token(token)

    if payload.get(JWT_TOKEN_TYPE_CLAIM) != ACCESS_TOKEN_TYPE:
        raise InvalidTokenException()

    return payload


def decode_refresh_token(token: str) -> dict[str, Any]:
    """
    Decode a token and require refresh-token privileges.

    Access tokens cannot be used as refresh tokens.
    """

    payload = decode_token(token)

    if payload.get(JWT_TOKEN_TYPE_CLAIM) != REFRESH_TOKEN_TYPE:
        raise InvalidTokenException()

    return payload


# ============================================================================
# Token utility
# ============================================================================

def generate_secure_token(length: int = 32) -> str:
    """
    Generate a cryptographically secure random URL-safe token.

    Useful for verification and password-reset workflows.
    """

    if not isinstance(length, int) or isinstance(length, bool):
        raise ValueError("Token length must be an integer.")

    if not 16 <= length <= 128:
        raise ValueError("Token length must be between 16 and 128.")

    return secrets.token_urlsafe(length)
