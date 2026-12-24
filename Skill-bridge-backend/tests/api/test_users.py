"""API tests for user account endpoints and admin RBAC."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_user_self_access_and_admin_rbac(
    client: TestClient,
    user_headers: dict[str, str],
    admin_headers: dict[str, str],
) -> None:
    # Standard user can read /users/me
    me = client.get("/api/v1/users/me", headers=user_headers)
    assert me.status_code == 200
    assert "password_hash" not in me.text

    # Unauthenticated access rejected
    assert client.get("/api/v1/users/me").status_code == 401

    # Standard user forbidden from admin listing
    assert client.get("/api/v1/users", headers=user_headers).status_code == 403

    # Admin can list users with pagination
    admin_list = client.get("/api/v1/users?page=1&page_size=10", headers=admin_headers)
    assert admin_list.status_code == 200
    body = admin_list.json()
    assert body["pagination"]["total_items"] >= 2
    assert "password_hash" not in admin_list.text

    target_id = me.json()["data"]["id"]
    status_resp = client.patch(
        f"/api/v1/users/{target_id}/status",
        headers=admin_headers,
        json={"status": "suspended"},
    )
    assert status_resp.status_code == 200
    assert status_resp.json()["data"]["status"] == "suspended"

    # Suspended user's token is immediately rejected
    assert client.get("/api/v1/users/me", headers=user_headers).status_code == 401
