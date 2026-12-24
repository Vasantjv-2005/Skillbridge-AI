"""API tests for health checks and security headers."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_root_and_health_endpoints(client: TestClient) -> None:
    root_resp = client.get("/")
    assert root_resp.status_code == 200
    assert root_resp.json()["service"] == "SkillBridge AI"

    # Security & correlation headers from RequestContextMiddleware
    assert root_resp.headers["x-content-type-options"] == "nosniff"
    assert root_resp.headers["x-frame-options"] == "DENY"
    assert "x-request-id" in root_resp.headers
    assert "x-process-time" in root_resp.headers

    health_resp = client.get("/api/v1/health")
    assert health_resp.status_code == 200
    body = health_resp.json()
    assert body["success"] is True
    assert body["data"]["database"]["healthy"] is True

    db_resp = client.get("/api/v1/health/database")
    assert db_resp.status_code == 200


@pytest.mark.api
def test_database_health_degraded_returns_503(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import app.api.v1.endpoints.health as ep_health

    monkeypatch.setattr(
        ep_health,
        "check_database_health",
        lambda: {"status": "disconnected", "database": "skillbridge_test", "healthy": False},
    )
    resp = client.get("/api/v1/health/database")
    assert resp.status_code == 503
    assert resp.json()["success"] is False
