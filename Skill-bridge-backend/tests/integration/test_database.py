"""Integration/schema consistency tests for MongoDB configuration and registries."""

from __future__ import annotations

import pytest

from app.core.constants import DATABASE_COLLECTIONS as CONSTANT_COLLECTIONS
from app.core.constants import (
    CareerDemandLevel,
    CareerTransitionStatus,
    LearningResourceType,
    SkillRelationshipType,
    SkillRequirementType,
    UserRole,
    UserStatus,
)
from app.database.collections import (
    COLLECTION_COUNT,
    DATABASE_COLLECTIONS,
    CollectionName,
)
from app.database.indexes import INDEX_DEFINITIONS, validate_index_registry
from app.database.validators import (
    COLLECTION_VALIDATORS,
    validate_registry_completeness,
)


@pytest.mark.integration
def test_thirteen_collection_registry_consistency() -> None:
    assert COLLECTION_COUNT == 13
    assert set(DATABASE_COLLECTIONS) == set(CONSTANT_COLLECTIONS)
    validate_registry_completeness()
    validate_index_registry()


@pytest.mark.integration
def test_validator_enums_match_application_constants() -> None:
    users_props = COLLECTION_VALIDATORS[CollectionName.USERS]["properties"]
    assert set(users_props["role"]["enum"]) == {r.value for r in UserRole}
    assert set(users_props["status"]["enum"]) == {s.value for s in UserStatus}

    careers_props = COLLECTION_VALIDATORS[CollectionName.CAREERS]["properties"]
    assert set(careers_props["demand_level"]["enum"]) == {d.value for d in CareerDemandLevel}

    career_skills_props = COLLECTION_VALIDATORS[CollectionName.CAREER_SKILLS]["properties"]
    assert set(career_skills_props["importance"]["enum"]) == {i.value for i in SkillRequirementType}

    rel_props = COLLECTION_VALIDATORS[CollectionName.SKILL_RELATIONSHIPS]["properties"]
    assert set(rel_props["relationship_type"]["enum"]) == {t.value for t in SkillRelationshipType}

    transition_props = COLLECTION_VALIDATORS[CollectionName.CAREER_TRANSITIONS]["properties"]
    assert set(transition_props["status"]["enum"]) == {s.value for s in CareerTransitionStatus}

    res_props = COLLECTION_VALIDATORS[CollectionName.LEARNING_RESOURCES]["properties"]
    assert set(res_props["resource_type"]["enum"]) == {t.value for t in LearningResourceType}


@pytest.mark.integration
def test_unique_constraints_configured() -> None:
    user_indexes = {idx.name: idx for idx in INDEX_DEFINITIONS[CollectionName.USERS]}
    assert user_indexes["uq_users_email"].unique is True

    skill_indexes = {idx.name: idx for idx in INDEX_DEFINITIONS[CollectionName.SKILLS]}
    assert skill_indexes["uq_skills_normalized_name"].unique is True

    user_skill_indexes = {idx.name: idx for idx in INDEX_DEFINITIONS[CollectionName.USER_SKILLS]}
    assert user_skill_indexes["uq_user_skills_user_skill"].unique is True

    career_indexes = {idx.name: idx for idx in INDEX_DEFINITIONS[CollectionName.CAREERS]}
    assert career_indexes["uq_careers_normalized_title"].unique is True
