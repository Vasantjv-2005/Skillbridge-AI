"""API tests for weighted career recommendations and user isolation."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.api
def test_recommendations_generate_filter_and_isolation(
    client: TestClient,
    fake_db: InMemoryDatabase,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    _, other_headers = create_seeded_user(fake_db, email="other_rec@example.com")

    # Empty catalogue yields empty list cleanly
    empty_resp = client.post(
        "/api/v1/recommendations/generate",
        headers=user_headers,
        json={"limit": 5},
    )
    assert empty_resp.status_code == 200
    assert empty_resp.json()["data"] == []

    py_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Python", "category": "technical"},
    ).json()["data"]["id"]
    rust_id = client.post(
        "/api/v1/skills",
        headers=admin_headers,
        json={"name": "Rust", "category": "technical"},
    ).json()["data"]["id"]

    c_py = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={"title": "Python Dev", "industry": "Software", "description": "Python backend engineer."},
    ).json()["data"]["id"]
    c_rust = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={"title": "Rust Dev", "industry": "Systems", "description": "Rust systems engineer."},
    ).json()["data"]["id"]
    c_inactive = client.post(
        "/api/v1/careers",
        headers=admin_headers,
        json={
            "title": "Archived Python Role",
            "industry": "Software",
            "description": "Inactive role must never be recommended.",
            "is_active": False,
        },
    ).json()["data"]["id"]

    for cid, sid in ((c_py, py_id), (c_rust, rust_id), (c_inactive, py_id)):
        client.put(
            f"/api/v1/careers/{cid}/skills",
            headers=admin_headers,
            json={"skill_id": sid, "importance": "mandatory", "minimum_proficiency": "intermediate", "weight": 3.0},
        )

    client.post(
        "/api/v1/skills/me",
        headers=user_headers,
        json={"skill_id": py_id, "proficiency": "advanced"},
    )

    gen = client.post(
        "/api/v1/recommendations/generate",
        headers=user_headers,
        json={"limit": 10, "min_match_score": 0.0},
    )
    assert gen.status_code == 200
    items = gen.json()["data"]
    titles = [item["career_title"] for item in items]
    assert "Archived Python Role" not in titles
    assert titles[0] == "Python Dev"
    assert items[0]["match_score"] == 100.0
    rec_id = items[0]["id"]

    # Pagination & filter
    listed = client.get("/api/v1/recommendations?min_match_score=50", headers=user_headers)
    assert listed.status_code == 200
    assert listed.json()["pagination"]["total_items"] == 1

    # User isolation
    assert client.get(f"/api/v1/recommendations/{rec_id}", headers=other_headers).status_code == 403
    assert client.get(f"/api/v1/recommendations/{rec_id}", headers=user_headers).status_code == 200
