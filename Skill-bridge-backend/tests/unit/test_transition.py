"""Unit tests for career transition effort estimation and route constraints."""

from __future__ import annotations

import pytest

from app.services.transition_service import BASE_HOURS_BY_PROFICIENCY, TransitionService
from tests.conftest import InMemoryDatabase, create_seeded_user


@pytest.mark.unit
def test_transition_effort_heuristic_scales_by_proficiency_gap(fake_db: InMemoryDatabase) -> None:
    from app.services.career_service import CareerService
    from app.services.skill_service import SkillService

    user, _ = create_seeded_user(fake_db, email="learner@example.com")
    skills_svc = SkillService(fake_db)
    careers_svc = CareerService(fake_db)

    py = skills_svc.create_skill(name="Python")
    ml = skills_svc.create_skill(name="Machine Learning")
    career = careers_svc.create_career(
        title="ML Engineer",
        description="Builds and deploys ML models.",
    )
    from app.core.constants import SkillProficiency, SkillRequirementType

    careers_svc.set_career_skill(
        career_id=career["id"],
        skill_id=py["id"],
        importance=SkillRequirementType.MANDATORY,
        minimum_proficiency=SkillProficiency.ADVANCED,
        weight=3.0,
    )
    careers_svc.set_career_skill(
        career_id=career["id"],
        skill_id=ml["id"],
        importance=SkillRequirementType.MANDATORY,
        minimum_proficiency=SkillProficiency.INTERMEDIATE,
        weight=3.0,
    )
    # User already meets Python at advanced, lacks ML (intermediate -> 40h heuristic).
    skills_svc.upsert_user_skill(
        user_id=user["_id"],
        skill_id=py["id"],
        proficiency=SkillProficiency.ADVANCED,
    )

    from bson import ObjectId

    svc = TransitionService(fake_db)
    req_ids, req_names, hours = svc._estimate_target_skill_gaps(
        user_id=user["_id"],
        target_career_id=ObjectId(career["id"]),
    )
    assert req_names == ["Machine Learning"]
    assert len(req_ids) == 1
    assert hours == BASE_HOURS_BY_PROFICIENCY["intermediate"]
