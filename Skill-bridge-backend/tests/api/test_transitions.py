"""API tests for career transition simulation, persistence, progress, and isolation."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.api
def test_transition_simulator_lifecycle_and_isolation(
    client: TestClient,
    fake_db: InMemoryDatabase,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    _, other_headers = create_seeded_user(fake_db, email="other_tr@example.com")

    def _skill(name: str) -> str:
        return client.post(
            "/api/v1/skills",
            headers=admin_headers,
            json={"name": name, "category": "technical"},
        ).json()["data"]["id"]

    def _career(title: str) -> str:
        return client.post(
            "/api/v1/careers",
            headers=admin_headers,
            json={"title": title, "description": f"Structured role description for {title}."},
        ).json()["data"]["id"]

    def _req(cid: str, sid: str, importance: str = "mandatory", weight: float = 2.0) -> None:
        client.put(
            f"/api/v1/careers/{cid}/skills",
            headers=admin_headers,
            json={"skill_id": sid, "importance": importance, "minimum_proficiency": "intermediate", "weight": weight},
        )

    py = _skill("Python")
    sql = _skill("SQL")
    ml = _skill("Machine Learning")
    paint = _skill("Sculpting")

    c_dev = _career("Python Developer")
    c_da = _career("Data Analyst")
    c_ml = _career("ML Engineer")
    c_art = _career("Sculptor")

    _req(c_dev, py)
    _req(c_dev, sql, "preferred", 1.0)
    _req(c_da, py)
    _req(c_da, sql)
    _req(c_ml, py)
    _req(c_ml, ml)
    _req(c_art, paint)

    # Disconnected transition returns 404
    assert (
        client.post(
            "/api/v1/transitions",
            headers=user_headers,
            json={"source_career_id": c_dev, "target_career_id": c_art},
        ).status_code
        == 404
    )

    # Invalid career ID returns 422
    assert (
        client.post(
            "/api/v1/transitions",
            headers=user_headers,
            json={"source_career_id": "invalid-id", "target_career_id": c_ml},
        ).status_code
        == 422
    )

    # Valid transition simulation persisted
    create_resp = client.post(
        "/api/v1/transitions",
        headers=user_headers,
        json={"source_career_id": c_dev, "target_career_id": c_ml, "max_hops": 3, "max_paths": 5},
    )
    assert create_resp.status_code == 201
    tr = create_resp.json()["data"]
    assert tr["status"] == "analyzed"
    assert tr["routes_found"] >= 1
    assert tr["estimated_effort_hours"] > 0
    tr_id = tr["id"]

    # Update status and progress
    patch_resp = client.patch(
        f"/api/v1/transitions/{tr_id}",
        headers=user_headers,
        json={"status": "in_progress", "progress_percentage": 35.0},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["data"]["status"] == "in_progress"
    assert patch_resp.json()["data"]["progress_percentage"] == 35.0

    # Unauthorized user cannot read or update another user's transition
    assert client.get(f"/api/v1/transitions/{tr_id}", headers=other_headers).status_code == 403
    assert (
        client.patch(
            f"/api/v1/transitions/{tr_id}",
            headers=other_headers,
            json={"status": "cancelled"},
        ).status_code
        == 403
    )

    listed = client.get("/api/v1/transitions?status=in_progress", headers=user_headers)
    assert listed.status_code == 200
    assert listed.json()["pagination"]["total_items"] == 1
