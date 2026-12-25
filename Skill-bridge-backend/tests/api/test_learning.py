"""API tests for learning resources, gap matching, roadmap generation, and progress."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.api
def test_learning_resources_and_roadmap_lifecycle(
    client: TestClient,
    fake_db: InMemoryDatabase,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    _, other_headers = create_seeded_user(fake_db, email="other_lr@example.com")

    py_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Python", "category": "technical"},
    ).json()["data"]["id"]
    docker_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Docker", "category": "tool"},
    ).json()["data"]["id"]

    career_id = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={"title": "Platform Developer", "description": "Builds containerized Python services."},
    ).json()["data"]["id"]
    client.put(
        f"/api/v1/careers/{career_id}/skills",
        headers=admin_headers,
        json={"skill_id": py_id, "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 3.0},
    )
    client.put(
        f"/api/v1/careers/{career_id}/skills",
        headers=admin_headers,
        json={"skill_id": docker_id, "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 2.0},
    )

    # Admin creates validated resource (non-admin forbidden)
    assert (
        client.post(
            "/api/v1/learning/resources",
            headers=user_headers,
            json={
                "title": "Blocked",
                "url": "https://docs.python.org/3/tutorial/",
                "resource_type": "documentation",
                "difficulty": "beginner",
            },
        ).status_code
        == 403
    )

    res_resp = client.post(
        "/api/v1/learning/resources",
        headers=admin_headers,
        json={
            "title": "Python Official Tutorial",
            "provider": "Python Software Foundation",
            "url": "https://docs.python.org/3/tutorial/",
            "resource_type": "documentation",
            "difficulty": "beginner",
            "skill_ids": [py_id],
        },
    )
    assert res_resp.status_code == 201
    assert res_resp.json()["data"]["is_verified"] is False

    # Duplicate URL rejected
    dup_resp = client.post(
        "/api/v1/learning/resources",
        headers=admin_headers,
        json={
            "title": "Duplicate",
            "url": "https://docs.python.org/3/tutorial/",
            "resource_type": "documentation",
            "difficulty": "beginner",
        },
    )
    assert dup_resp.status_code == 409

    # Invalid URL rejected
    bad_url = client.post(
        "/api/v1/learning/resources",
        headers=admin_headers,
        json={
            "title": "Bad URL",
            "url": "javascript:alert(1)",
            "resource_type": "documentation",
            "difficulty": "beginner",
        },
    )
    assert bad_url.status_code == 422

    # Recommend resources matched to user's missing skills
    rec = client.get(f"/api/v1/learning/resources/recommendations?career_id={career_id}", headers=user_headers)
    assert rec.status_code == 200
    assert len(rec.json()["data"]) == 1

    # Generate roadmap with 2 missing skills
    rm_resp = client.post(
        "/api/v1/learning/roadmaps",
        headers=user_headers,
        json={"target_career_id": career_id},
    )
    assert rm_resp.status_code == 201
    rm = rm_resp.json()["data"]
    assert len(rm["steps"]) == 2
    assert rm["progress_percentage"] == 0.0
    assert rm["status"] == "not_started"
    rm_id = rm["id"]

    # Complete step 1 -> 50% progress, in_progress
    s1 = client.patch(
        f"/api/v1/learning/roadmaps/{rm_id}/steps/1",
        headers=user_headers,
        json={"status": "completed"},
    )
    assert s1.status_code == 200
    assert s1.json()["data"]["progress_percentage"] == 50.0
    assert s1.json()["data"]["status"] == "in_progress"

    # Complete step 2 -> 100% progress, completed
    s2 = client.patch(
        f"/api/v1/learning/roadmaps/{rm_id}/steps/2",
        headers=user_headers,
        json={"status": "completed"},
    )
    assert s2.status_code == 200
    assert s2.json()["data"]["progress_percentage"] == 100.0
    assert s2.json()["data"]["status"] == "completed"

    # Invalid step number rejected
    assert (
        client.patch(
            f"/api/v1/learning/roadmaps/{rm_id}/steps/99",
            headers=user_headers,
            json={"status": "completed"},
        ).status_code
        == 422
    )

    # User isolation
    assert client.get(f"/api/v1/learning/roadmaps/{rm_id}", headers=other_headers).status_code == 403
