"""Integration tests for idempotent seed scripts and secure admin provisioning."""

from __future__ import annotations

import pytest

from scripts.create_admin import create_admin_account
from scripts.seed_careers import seed_careers
from scripts.seed_skill_relationships import seed_skill_relationships
from scripts.seed_skills import seed_skills
from tests.conftest import InMemoryDatabase


@pytest.mark.integration
def test_seed_scripts_are_idempotent_and_valid(fake_db: InMemoryDatabase) -> None:
    s1 = seed_skills(fake_db)
    assert s1["created"] > 40
    s2 = seed_skills(fake_db)
    assert s2["created"] == 0
    assert s2["updated"] == 0

    c1 = seed_careers(fake_db)
    assert c1["careers_created"] >= 10
    assert c1["missing_skills"] == []
    c2 = seed_careers(fake_db)
    assert c2["careers_created"] == 0
    assert c2["career_skill_links_created"] == 0

    # Ensure no fabricated demand_level was written
    for career in fake_db["careers"].find({}):
        assert "demand_level" not in career

    r1 = seed_skill_relationships(fake_db)
    assert r1["created"] >= 30
    assert r1["missing_pairs"] == []
    r2 = seed_skill_relationships(fake_db)
    assert r2["created"] == 0

    # Invalid seed skill raises ValueError
    with pytest.raises(ValueError):
        seed_skills(fake_db, items=[{"name": "   "}])


@pytest.mark.integration
def test_create_admin_idempotent_and_safe(fake_db: InMemoryDatabase) -> None:
    res1 = create_admin_account(
        fake_db,
        email="root@example.com",
        password="AdminStrongPassword!2026",
        full_name="Platform Admin",
    )
    assert res1["status"] == "created"
    assert res1["role"] == "admin"
    assert "password" not in res1

    res2 = create_admin_account(
        fake_db,
        email="root@example.com",
        password="AdminStrongPassword!2026",
    )
    assert res2["status"] == "already_exists"

    # Weak password rejected
    with pytest.raises(ValueError):
        create_admin_account(fake_db, email="weak@example.com", password="short")
