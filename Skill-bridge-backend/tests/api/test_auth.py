"""API tests for registration, login, JWT validation, refresh, logout, and RBAC."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.core.constants import UserStatus
from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.api
def test_register_login_me_refresh_and_logout_flow(client: TestClient) -> None:
    # Register
    reg_resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": "Alice@Example.com",
            "password": "StrongPassword!2026",
            "full_name": "Alice Tester",
        },
    )
    assert reg_resp.status_code == 201
    reg_data = reg_resp.json()["data"]
    assert "password_hash" not in reg_resp.text
    assert reg_data["user"]["email"] == "alice@example.com"
    access_token = reg_data["access_token"]
    refresh_token = reg_data["refresh_token"]

    # Duplicate registration rejected
    dup_resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": "alice@example.com",
            "password": "StrongPassword!2026",
        },
    )
    assert dup_resp.status_code == 409

    # /auth/me succeeds with access token
    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["data"]["email"] == "alice@example.com"

    # Refresh token MUST NOT be accepted as access token
    cross_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {refresh_token}"},
    )
    assert cross_resp.status_code == 401

    # Refresh succeeds
    refresh_resp = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert refresh_resp.status_code == 200
    new_access = refresh_resp.json()["data"]["access_token"]

    # Logout invalidates all prior tokens via token_version increment
    logout_resp = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {new_access}"},
    )
    assert logout_resp.status_code == 200

    stale_me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {new_access}"},
    )
    assert stale_me.status_code == 401

    stale_refresh = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert stale_refresh.status_code == 401

    # Login again works with valid credentials
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": "alice@example.com",
            "password": "StrongPassword!2026",
        },
    )
    assert login_resp.status_code == 200


@pytest.mark.api
def test_auth_validation_and_inactive_account_rejection(
    client: TestClient,
    fake_db: InMemoryDatabase,
) -> None:
    # Unexpected extra field forbidden
    extra_resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": "bob@example.com",
            "password": "StrongPassword!2026",
            "role": "admin",
        },
    )
    assert extra_resp.status_code == 422

    # Weak password rejected
    weak_resp = client.post(
        "/api/v1/auth/register",
        json={"email": "bob@example.com", "password": "short"},
    )
    assert weak_resp.status_code == 422

    # Wrong password rejected
    create_seeded_user(fake_db, email="active@example.com")
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "active@example.com", "password": "WrongPassword!99"},
    )
    assert bad_login.status_code == 401

    # Inactive account cannot access protected endpoints or login
    _, inactive_headers = create_seeded_user(
        fake_db,
        email="inactive@example.com",
        status=UserStatus.INACTIVE,
    )
    me_resp = client.get("/api/v1/auth/me", headers=inactive_headers)
    assert me_resp.status_code == 401
