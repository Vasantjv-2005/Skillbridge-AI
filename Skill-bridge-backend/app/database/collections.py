
"""
SkillBridge AI - MongoDB Collection Registry

Centralized definitions for all application MongoDB collections.

Responsibilities:
- Define canonical collection names.
- Provide a validated collection registry.
- Provide a safe helper for retrieving collection handles.
- Keep collection naming consistent across repositories and services.

Collection creation, indexes, and schema validation are handled by
their respective database modules.
"""

from __future__ import annotations

from enum import StrEnum
from typing import Final

from pymongo.collection import Collection
from pymongo.database import Database


class CollectionName(StrEnum):
    """Canonical MongoDB collection names."""

    USERS = "users"
    USER_PROFILES = "user_profiles"
    SKILLS = "skills"
    USER_SKILLS = "user_skills"
    CAREERS = "careers"
    CAREER_SKILLS = "career_skills"
    SKILL_RELATIONSHIPS = "skill_relationships"
    CAREER_RECOMMENDATIONS = "career_recommendations"
    SKILL_GAP_ANALYSES = "skill_gap_analyses"
    LEARNING_RESOURCES = "learning_resources"
    LEARNING_ROADMAPS = "learning_roadmaps"
    CAREER_TRANSITIONS = "career_transitions"
    AUDIT_LOGS = "audit_logs"


DATABASE_COLLECTIONS: Final[tuple[str, ...]] = tuple(
    collection.value for collection in CollectionName
)

COLLECTION_COUNT: Final[int] = len(DATABASE_COLLECTIONS)


def get_collection(
    database: Database,
    collection_name: CollectionName,
) -> Collection:
    """
    Return a MongoDB collection handle.

    Args:
        database: An initialized PyMongo Database instance.
        collection_name: A valid CollectionName enum member.

    Returns:
        A PyMongo Collection handle.

    Raises:
        TypeError: If the supplied database or collection name is invalid.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    if not isinstance(collection_name, CollectionName):
        raise TypeError(
            "collection_name must be a valid CollectionName member."
        )

    return database.get_collection(collection_name.value)


def get_all_collections(
    database: Database,
) -> dict[CollectionName, Collection]:
    """
    Return handles for every registered application collection.

    This function does not create collections on the MongoDB server.
    MongoDB creates collections when data is first inserted, unless
    they are explicitly created during database initialization.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    return {
        collection_name: database.get_collection(collection_name.value)
        for collection_name in CollectionName
    }


def is_registered_collection(collection_name: str) -> bool:
    """Check whether a collection name belongs to this application."""
    return collection_name in DATABASE_COLLECTIONS
