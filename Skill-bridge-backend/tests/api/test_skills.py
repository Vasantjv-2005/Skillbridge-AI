"""API tests for skill taxonomy, normalization, user skills, and relationships."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_skills_crud_user_skills_and_transferability(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    # Admin creates canonical skills
    py_resp = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Python", "category": "technical", "aliases": ["python3"]},
    )
    assert py_resp.status_code == 201
    py_id = py_resp.json()["data"]["id"]

    # Duplicate normalized skill rejected
    dup_resp = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "  python  ", "category": "technical"},
    )
    assert dup_resp.status_code == 409

    # Standard user cannot create canonical skill
    assert (
        client.post(
            "/api/v1/skills",
            headers=user_headers,
            json={"name": "Rust", "category": "technical"},
        ).status_code
        == 403
    )

    stats_resp = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Statistical Modeling", "category": "technical"},
    )
    ml_resp = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Machine Learning", "category": "technical"},
    )
    stats_id = stats_resp.json()["data"]["id"]
    ml_id = ml_resp.json()["data"]["id"]

    # Admin creates validated relationship
    rel_resp = client.post(
        "/api/v1/skills/relationships",
        headers=admin_headers,
        json={
            "source_skill_id": stats_id,
            "target_skill_id": ml_id,
            "relationship_type": "prerequisite",
            "strength": 0.75,
            "rationale": "Statistical foundations support supervised learning.",
        },
    )
    assert rel_resp.status_code == 201

    # Self-relationship rejected
    self_rel = client.post(
        "/api/v1/skills/relationships",
        headers=admin_headers,
        json={
            "source_skill_id": py_id,
            "target_skill_id": py_id,
            "relationship_type": "related",
            "strength": 0.5,
        },
    )
    assert self_rel.status_code == 422

    # User adds skill by ID and updates idempotently (no duplicate)
    add1 = client.post(
        "/api/v1/skills/me",
        headers=user_headers,
        json={"skill_id": stats_id, "proficiency": "intermediate", "years_of_experience": 2},
    )
    add2 = client.post(
        "/api/v1/skills/me",
        headers=user_headers,
        json={"skill_id": stats_id, "proficiency": "advanced", "years_of_experience": 3},
    )
    assert add1.status_code == 201
    assert add2.status_code == 201
    my_skills = client.get("/api/v1/skills/me", headers=user_headers)
    assert my_skills.json()["pagination"]["total_items"] == 1
    assert my_skills.json()["data"][0]["proficiency"] == "advanced"

    # Transferable skills endpoint identifies Machine Learning
    transferable = client.get("/api/v1/skills/me/transferable", headers=user_headers)
    assert transferable.status_code == 200
    assert transferable.json()["data"][0]["target_skill_name"] == "Machine Learning"

    # Normalization endpoint
    norm = client.post(
        "/api/v1/skills/normalize",
        headers=user_headers,
        json={"skills": ["JS", "postgres", "Python 3"]},
    )
    assert norm.status_code == 200
    assert [r["canonical_name"] for r in norm.json()["data"]] == [
        "JavaScript",
        "PostgreSQL",
        "Python",
    ]
