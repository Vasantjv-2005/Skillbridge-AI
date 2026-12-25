"""API tests for proficiency-aware skill gap analysis and user isolation."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.api
def test_skill_gap_analyze_upsert_and_isolation(
    client: TestClient,
    fake_db: InMemoryDatabase,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    _, other_headers = create_seeded_user(fake_db, email="other@example.com")

    py_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Python", "category": "technical"},
    ).json()["data"]["id"]
    sql_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "SQL", "category": "technical"},
    ).json()["data"]["id"]

    career_id = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={"title": "Data Analyst", "description": "Analyzes data using SQL and Python."},
    ).json()["data"]["id"]
    client.put(
        f"/api/v1/careers/{career_id}/skills",
        headers=admin_headers,
        json={"skill_id": py_id, "importance": "mandatory", "minimum_proficiency": "advanced", "weight": 3.0},
    )
    client.put(
        f"/api/v1/careers/{career_id}/skills",
        headers=admin_headers,
        json={"skill_id": sql_id, "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 2.0},
    )

    client.post(
        "/api/v1/skills/me",
        headers=user_headers,
        json={"skill_id": py_id, "proficiency": "beginner"},
    )

    resp1 = client.post(
        "/api/v1/skill-gaps/analyze",
        headers=user_headers,
        json={"career_id": career_id},
    )
    assert resp1.status_code == 200
    body1 = resp1.json()["data"]
    assert 0.0 < body1["gap_score"] < 100.0
    assert len(body1["items"]) == 2
    analysis_id = body1["id"]

    # Repeated analysis upserts instead of duplicating (user_id, career_id)
    resp2 = client.post(
        "/api/v1/skill-gaps/analyze",
        headers=user_headers,
        json={"career_id": career_id},
    )
    assert resp2.status_code == 200
    assert resp2.json()["data"]["id"] == analysis_id

    listed = client.get("/api/v1/skill-gaps", headers=user_headers)
    assert listed.status_code == 200
    assert listed.json()["pagination"]["total_items"] == 1

    # Another user MUST NOT access this analysis
    assert client.get(f"/api/v1/skill-gaps/{analysis_id}", headers=other_headers).status_code == 403
    # Admin can access
    assert client.get(f"/api/v1/skill-gaps/{analysis_id}", headers=admin_headers).status_code == 200
