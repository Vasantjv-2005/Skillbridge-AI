"""Unit tests for password hashing, JWT lifecycle, and security helpers."""

from __future__ import annotations

from datetime import UTC, timedelta

import pytest

from app.core.exceptions import ExpiredTokenException, InvalidTokenException
from app.core.security import (
    JWT_SUBJECT_CLAIM,
    JWT_TOKEN_TYPE_CLAIM,
    JWT_TOKEN_VERSION_CLAIM,
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    generate_secure_token,
    hash_password,
    verify_password,
)


@pytest.mark.unit
def test_password_hash_and_verify_roundtrip() -> None:
    password = "CorrectHorse!Battery99"
    hashed = hash_password(password)

    assert hashed != password
    assert hashed.startswith("$2b$")
    assert verify_password(password, hashed) is True
    assert verify_password("WrongPassword!2026", hashed) is False


@pytest.mark.unit
def test_password_length_and_malformed_hash_guards() -> None:
    with pytest.raises(ValueError):
        hash_password("a" * 73)

    with pytest.raises(ValueError):
        hash_password("")

    assert verify_password("ValidPass!123", "not-a-bcrypt-hash") is False
    assert verify_password("a" * 73, "$2b$12$invalid") is False


@pytest.mark.unit
def test_access_and_refresh_token_type_isolation() -> None:
    access = create_access_token("507f1f77bcf86cd799439011", token_version=2)
    refresh = create_refresh_token("507f1f77bcf86cd799439011", token_version=2)

    payload = decode_access_token(access)
    assert payload[JWT_SUBJECT_CLAIM] == "507f1f77bcf86cd799439011"
    assert payload[JWT_TOKEN_TYPE_CLAIM] == "access"
    assert payload[JWT_TOKEN_VERSION_CLAIM] == 2

    refresh_payload = decode_refresh_token(refresh)
    assert refresh_payload[JWT_TOKEN_TYPE_CLAIM] == "refresh"

    # Cross-type usage must fail
    with pytest.raises(InvalidTokenException):
        decode_access_token(refresh)

    with pytest.raises(InvalidTokenException):
        decode_refresh_token(access)


@pytest.mark.unit
def test_expired_and_tampered_tokens_rejected() -> None:
    expired = create_access_token(
        "507f1f77bcf86cd799439011",
        expires_delta=timedelta(milliseconds=1),
    )
    import time

    time.sleep(0.05)
    # PyJWT compares whole seconds; verify tampered token explicitly
    tampered = expired[:-4] + "XXXX"
    with pytest.raises(InvalidTokenException):
        decode_access_token(tampered)

    # Create explicitly backdated token to deterministically test expiration
    from datetime import datetime

    import jwt

    from app.core.config import settings

    past = datetime.now(UTC) - timedelta(minutes=10)
    expired_jwt = jwt.encode(
        {
            "sub": "507f1f77bcf86cd799439011",
            "iat": past - timedelta(minutes=5),
            "exp": past,
            "jti": "expired-test-jti",
            "type": "access",
        },
        settings.JWT_SECRET_KEY.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )
    with pytest.raises(ExpiredTokenException):
        decode_access_token(expired_jwt)


@pytest.mark.unit
def test_generate_secure_token_bounds() -> None:
    tok = generate_secure_token(32)
    assert isinstance(tok, str) and len(tok) >= 32
    with pytest.raises(ValueError):
        generate_secure_token(8)
