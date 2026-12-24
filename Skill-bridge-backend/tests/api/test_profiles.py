"""API tests for user profile retrieval and updates."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.api
def test_profile_get_and_upsert(
    client: TestClient,
    user_headers: dict[str, str],
) -> None:
    empty = client.get("/api/v1/profiles/me", headers=user_headers)
    assert empty.status_code == 200
    assert empty.json()["data"]["education"] == []

    updated = client.put(
        "/api/v1/profiles/me",
        headers=user_headers,
        json={
            "full_name": "Test Learner",
            "headline": "Python Backend Developer",
            "location": "Bengaluru",
            "education": [
                {
                    "institution": "National Institute of Technology",
                    "degree": "B.Tech",
                    "field_of_study": "Computer Science",
                    "start_year": 2019,
                    "end_year": 2023,
                }
            ],
        },
    )
    assert updated.status_code == 200
    data = updated.json()["data"]
    assert data["full_name"] == "Test Learner"
    assert len(data["education"]) == 1
