
"""
SkillBridge AI - MongoDB Index Management

Centralized index definitions and creation utilities.

Responsibilities:
- Define indexes for all application collections.
- Enforce uniqueness where required.
- Optimize frequently executed queries.
- Support idempotent database initialization.
- Keep index creation separate from collection validation.

Important:
Index creation is synchronous and uses PyMongo.
Run it during application startup or a controlled database migration.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Any

from pymongo import ASCENDING, DESCENDING, IndexModel
from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.database.collections import CollectionName

logger = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class IndexDefinition:
    """Describes one MongoDB index."""

    keys: tuple[tuple[str, int], ...]
    name: str
    unique: bool = False
    sparse: bool = False
    expire_after_seconds: int | None = None

    def to_index_model(self) -> IndexModel:
        """Convert this definition into a PyMongo IndexModel."""
        options: dict[str, Any] = {
            "name": self.name,
            "unique": self.unique,
            "sparse": self.sparse,
        }

        if self.expire_after_seconds is not None:
            options["expireAfterSeconds"] = self.expire_after_seconds

        return IndexModel(list(self.keys), **options)


INDEX_DEFINITIONS: dict[CollectionName, tuple[IndexDefinition, ...]] = {
    CollectionName.USERS: (
        IndexDefinition(
            keys=(("email", ASCENDING),),
            name="uq_users_email",
            unique=True,
        ),
        IndexDefinition(
            keys=(("status", ASCENDING), ("created_at", DESCENDING)),
            name="ix_users_status_created",
        ),
        IndexDefinition(
            keys=(("role", ASCENDING),),
            name="ix_users_role",
        ),
    ),

    CollectionName.USER_PROFILES: (
        IndexDefinition(
            keys=(("user_id", ASCENDING),),
            name="uq_user_profiles_user_id",
            unique=True,
        ),
        IndexDefinition(
            keys=(("location", ASCENDING),),
            name="ix_user_profiles_location",
            sparse=True,
        ),
        IndexDefinition(
            keys=(("resumes.resume_id", ASCENDING),),
            name="ix_user_profiles_resumes_id",
            sparse=True,
        ),
    ),

    CollectionName.SKILLS: (
        IndexDefinition(
            keys=(("normalized_name", ASCENDING),),
            name="uq_skills_normalized_name",
            unique=True,
        ),
        IndexDefinition(
            keys=(("category", ASCENDING),),
            name="ix_skills_category",
        ),
        IndexDefinition(
            keys=(("aliases", ASCENDING),),
            name="ix_skills_aliases",
        ),
    ),

    CollectionName.USER_SKILLS: (
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("skill_id", ASCENDING)),
            name="uq_user_skills_user_skill",
            unique=True,
        ),
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("proficiency", ASCENDING)),
            name="ix_user_skills_user_proficiency",
        ),
        IndexDefinition(
            keys=(("skill_id", ASCENDING),),
            name="ix_user_skills_skill",
        ),
    ),

    CollectionName.CAREERS: (
        IndexDefinition(
            keys=(("normalized_title", ASCENDING),),
            name="uq_careers_normalized_title",
            unique=True,
        ),
        IndexDefinition(
            keys=(("industry", ASCENDING), ("is_active", ASCENDING)),
            name="ix_careers_industry_active",
        ),
        IndexDefinition(
            keys=(("demand_level", ASCENDING),),
            name="ix_careers_demand",
        ),
    ),

    CollectionName.CAREER_SKILLS: (
        IndexDefinition(
            keys=(("career_id", ASCENDING), ("skill_id", ASCENDING)),
            name="uq_career_skills_career_skill",
            unique=True,
        ),
        IndexDefinition(
            keys=(("skill_id", ASCENDING), ("importance", ASCENDING)),
            name="ix_career_skills_skill_importance",
        ),
    ),

    CollectionName.SKILL_RELATIONSHIPS: (
        IndexDefinition(
            keys=(
                ("source_skill_id", ASCENDING),
                ("target_skill_id", ASCENDING),
                ("relationship_type", ASCENDING),
            ),
            name="uq_skill_relationship_direction_type",
            unique=True,
        ),
        IndexDefinition(
            keys=(("target_skill_id", ASCENDING),),
            name="ix_skill_relationship_target",
        ),
        IndexDefinition(
            keys=(("relationship_type", ASCENDING), ("strength", DESCENDING)),
            name="ix_skill_relationship_type_strength",
        ),
    ),

    CollectionName.CAREER_RECOMMENDATIONS: (
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("created_at", DESCENDING)),
            name="ix_recommendations_user_created",
        ),
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("career_id", ASCENDING)),
            name="ix_recommendations_user_career",
        ),
        IndexDefinition(
            keys=(("career_id", ASCENDING),),
            name="ix_recommendations_career",
        ),
    ),

    CollectionName.SKILL_GAP_ANALYSES: (
        IndexDefinition(
            keys=(
                ("user_id", ASCENDING),
                ("career_id", ASCENDING),
                ("created_at", DESCENDING),
            ),
            name="ix_skill_gaps_user_career_created",
        ),
        IndexDefinition(
            keys=(("career_id", ASCENDING),),
            name="ix_skill_gaps_career",
        ),
    ),

    CollectionName.LEARNING_RESOURCES: (
        IndexDefinition(
            keys=(("url", ASCENDING),),
            name="uq_learning_resources_url",
            unique=True,
        ),
        IndexDefinition(
            keys=(("skill_ids", ASCENDING),),
            name="ix_learning_resources_skills",
        ),
        IndexDefinition(
            keys=(
                ("resource_type", ASCENDING),
                ("difficulty", ASCENDING),
            ),
            name="ix_learning_resources_type_difficulty",
        ),
    ),

    CollectionName.LEARNING_ROADMAPS: (
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("status", ASCENDING)),
            name="ix_roadmaps_user_status",
        ),
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("created_at", DESCENDING)),
            name="ix_roadmaps_user_created",
        ),
        IndexDefinition(
            keys=(("target_career_id", ASCENDING),),
            name="ix_roadmaps_target_career",
        ),
    ),

    CollectionName.CAREER_TRANSITIONS: (
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("status", ASCENDING)),
            name="ix_transitions_user_status",
        ),
        IndexDefinition(
            keys=(
                ("source_career_id", ASCENDING),
                ("target_career_id", ASCENDING),
            ),
            name="ix_transitions_source_target",
        ),
        IndexDefinition(
            keys=(("user_id", ASCENDING), ("created_at", DESCENDING)),
            name="ix_transitions_user_created",
        ),
    ),

    CollectionName.AUDIT_LOGS: (
        IndexDefinition(
            keys=(("created_at", DESCENDING),),
            name="ix_audit_logs_created",
        ),
        IndexDefinition(
            keys=(("actor_id", ASCENDING), ("created_at", DESCENDING)),
            name="ix_audit_logs_actor_created",
        ),
        IndexDefinition(
            keys=(
                ("resource_type", ASCENDING),
                ("resource_id", ASCENDING),
                ("created_at", DESCENDING),
            ),
            name="ix_audit_logs_resource_created",
        ),
        IndexDefinition(
            keys=(("action", ASCENDING), ("created_at", DESCENDING)),
            name="ix_audit_logs_action_created",
        ),
    ),
}


def validate_index_registry() -> None:
    """
    Validate that every registered collection has index definitions.

    Raises:
        RuntimeError: If the index registry is incomplete or invalid.
    """
    registered = set(CollectionName)
    configured = set(INDEX_DEFINITIONS)

    missing = registered - configured
    unexpected = configured - registered

    if missing or unexpected:
        raise RuntimeError(
            "MongoDB index registry mismatch. "
            f"Missing: {[item.value for item in missing]}; "
            f"Unexpected: {[item.value for item in unexpected]}"
        )

    for collection_name, definitions in INDEX_DEFINITIONS.items():
        names = [definition.name for definition in definitions]

        if len(names) != len(set(names)):
            raise RuntimeError(
                f"Duplicate index names found in {collection_name.value}."
            )

        for definition in definitions:
            if not definition.keys:
                raise RuntimeError(
                    f"Empty index definition: {definition.name}"
                )

            if definition.expire_after_seconds is not None:
                if definition.expire_after_seconds < 0:
                    raise RuntimeError(
                        f"Invalid TTL for index {definition.name}."
                    )


def create_collection_indexes(
    database: Database,
    collection_name: CollectionName,
) -> list[str]:
    """
    Create all configured indexes for one collection.

    MongoDB's createIndexes operation is idempotent when the existing
    index specification matches the requested specification.

    Returns:
        Names of the created or already-existing indexes.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    if not isinstance(collection_name, CollectionName):
        raise TypeError(
            "collection_name must be a valid CollectionName member."
        )

    definitions = INDEX_DEFINITIONS[collection_name]
    collection: Collection = database.get_collection(collection_name.value)

    if not definitions:
        return []

    models = [
        definition.to_index_model()
        for definition in definitions
    ]

    try:
        index_names = collection.create_indexes(models)

        logger.info(
            "MongoDB indexes ensured",
            extra={
                "collection": collection_name.value,
                "index_count": len(index_names),
            },
        )

        return index_names

    except PyMongoError:
        logger.exception(
            "Failed to create MongoDB indexes for collection %s",
            collection_name.value,
        )
        raise


def create_all_indexes(database: Database) -> dict[str, list[str]]:
    """
    Create indexes for every registered collection.

    Returns:
        Mapping of collection names to their index names.

    Raises:
        TypeError: If database is not a PyMongo Database.
        PyMongoError: If MongoDB rejects an index operation.

    Note:
        This operation is not transactional. If an index fails,
        indexes created on earlier collections remain in place.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    validate_index_registry()

    results: dict[str, list[str]] = {}

    for collection_name in CollectionName:
        results[collection_name.value] = create_collection_indexes(
            database,
            collection_name,
        )

    logger.info(
        "MongoDB index initialization completed",
        extra={"collection_count": len(results)},
    )

    return results


def get_index_definitions(
    collection_name: CollectionName,
) -> tuple[IndexDefinition, ...]:
    """Return immutable index definitions for a collection."""
    if not isinstance(collection_name, CollectionName):
        raise TypeError(
            "collection_name must be a valid CollectionName member."
        )

    return INDEX_DEFINITIONS[collection_name]
