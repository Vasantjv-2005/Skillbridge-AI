"""API tests for career catalogue CRUD, filtering, and skill requirements."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_career_catalogue_and_requirements(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    skill_resp = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Python", "category": "technical"},
    )
    py_id = skill_resp.json()["data"]["id"]

    career_resp = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={
            "title": "Backend Developer",
            "description": "Designs and maintains server-side APIs and data systems.",
            "industry": "Software Engineering",
            "seniority_level": "mid",
            "demand_level": "high",
        },
    )
    assert career_resp.status_code == 201
    career_id = career_resp.json()["data"]["id"]

    # Duplicate normalized title rejected
    assert (
        client.post(
            "/api/v1/careers",
            headers=admin_headers,
            json={
                "title": "backend developer",
                "description": "Duplicate role description for testing uniqueness.",
            },
        ).status_code
        == 409
    )

    # Non-admin cannot create career
    assert (
        client.post(
            "/api/v1/careers",
            headers=user_headers,
            json={
                "title": "Unauthorized Role",
                "description": "Should be rejected by RBAC guard.",
            },
        ).status_code
        == 403
    )

    # Attach mandatory skill requirement
    req_resp = client.put(
        f"/api/v1/careers/{career_id}/skills",
        headers=admin_headers,
        json={
            "skill_id": py_id,
            "importance": "mandatory",
            "minimum_proficiency": "advanced",
            "weight": 3.0,
        },
    )
    assert req_resp.status_code == 200

    # Detail endpoint returns enriched skill requirements
    detail = client.get(f"/api/v1/careers/{career_id}")
    assert detail.status_code == 200
    assert detail.json()["data"]["mandatory_skill_count"] == 1
    assert detail.json()["data"]["skills"][0]["skill_name"] == "Python"

    # Search and filter
    filtered = client.get("/api/v1/careers?industry=Software%20Engineering&search=Backend")
    assert filtered.status_code == 200
    assert filtered.json()["pagination"]["total_items"] == 1
