
"""
SkillBridge AI - MongoDB Document Validators

Defines MongoDB JSON Schema validators for all application collections.

Responsibilities:
- Enforce document structure and BSON field types.
- Define required fields.
- Prevent malformed documents from being inserted or updated.
- Centralize validation schemas for database initialization.

These validators intentionally focus on structural integrity.
Business rules, authorization, and cross-document validation belong
in the application service layer.
"""

from __future__ import annotations

from typing import Any

from app.database.collections import CollectionName

JSONSchema = dict[str, Any]


def _object_schema(
    properties: dict[str, Any],
    required: list[str],
) -> JSONSchema:
    """Build a consistent MongoDB object schema."""
    return {
        "bsonType": "object",
        "required": required,
        "properties": {
            "_id": {"bsonType": "objectId"},
            **properties,
        },
    }


def _string(
    *,
    max_length: int | None = None,
    enum: list[str] | None = None,
) -> JSONSchema:
    """Build a BSON string field definition."""
    schema: JSONSchema = {"bsonType": "string"}

    if max_length is not None:
        schema["maxLength"] = max_length

    if enum is not None:
        schema["enum"] = enum

    return schema


def _number(
    *,
    minimum: float | None = None,
) -> JSONSchema:
    """Build a BSON numeric field definition."""
    schema: JSONSchema = {"bsonType": ["int", "long", "double", "decimal"]}

    if minimum is not None:
        schema["minimum"] = minimum

    return schema


def _date() -> JSONSchema:
    """Build a BSON date field definition."""
    return {"bsonType": "date"}


def _object_id() -> JSONSchema:
    """Build a BSON ObjectId field definition."""
    return {"bsonType": "objectId"}


def _string_array() -> JSONSchema:
    """Build an array of strings."""
    return {
        "bsonType": "array",
        "items": {"bsonType": "string"},
    }


def _object_id_array() -> JSONSchema:
    """Build an array of ObjectIds."""
    return {
        "bsonType": "array",
        "items": {"bsonType": "objectId"},
    }


COLLECTION_VALIDATORS: dict[CollectionName, JSONSchema] = {
    CollectionName.USERS: _object_schema(
        properties={
            "email": _string(max_length=320),
            "password_hash": _string(max_length=255),
            "role": _string(enum=["user", "admin"]),
            "status": _string(
                enum=[
                    "active",
                    "inactive",
                    "suspended",
                    "pending_verification",
                ]
            ),
            "is_email_verified": {"bsonType": "bool"},
            "token_version": {"bsonType": ["int", "long"], "minimum": 0},
            "last_login_at": _date(),
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "email",
            "password_hash",
            "role",
            "status",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.USER_PROFILES: _object_schema(
        properties={
            "user_id": _object_id(),
            "full_name": _string(max_length=150),
            "headline": _string(max_length=250),
            "summary": _string(max_length=5000),
            "location": _string(max_length=250),
            "education": {
                "bsonType": "array",
                "items": {"bsonType": "object"},
            },
            "experience": {
                "bsonType": "array",
                "items": {"bsonType": "object"},
            },
            "resumes": {
                "bsonType": "array",
                "items": {"bsonType": "object"},
            },
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=["user_id", "created_at", "updated_at"],
    ),

    CollectionName.SKILLS: _object_schema(
        properties={
            "name": _string(max_length=150),
            "normalized_name": _string(max_length=150),
            "category": _string(
                enum=[
                    "technical",
                    "soft",
                    "domain",
                    "tool",
                    "language",
                    "other",
                ]
            ),
            "subcategory": _string(max_length=100),
            "description": _string(max_length=2000),
            "aliases": _string_array(),
            "source": _string(max_length=100),
            "is_active": {"bsonType": "bool"},
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=["name", "normalized_name", "created_at", "updated_at"],
    ),

    CollectionName.USER_SKILLS: _object_schema(
        properties={
            "user_id": _object_id(),
            "skill_id": _object_id(),
            "proficiency": _string(
                enum=["beginner", "intermediate", "advanced", "expert"]
            ),
            "years_of_experience": _number(minimum=0),
            "confidence": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 1,
            },
            "is_verified": {"bsonType": "bool"},
            "source": _string(
                enum=["resume", "manual", "assessment", "import"]
            ),
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "user_id",
            "skill_id",
            "proficiency",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.CAREERS: _object_schema(
        properties={
            "title": _string(max_length=200),
            "normalized_title": _string(max_length=200),
            "description": _string(max_length=5000),
            "industry": _string(max_length=150),
            "seniority_level": _string(max_length=100),
            "demand_level": _string(
                enum=["very_low", "low", "moderate", "high", "very_high"]
            ),
            "career_code": _string(max_length=100),
            "alternative_titles": _string_array(),
            "typical_experience_years": _number(minimum=0),
            "source": _string(max_length=100),
            "source_version": _string(max_length=50),
            "is_active": {"bsonType": "bool"},
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "title",
            "normalized_title",
            "description",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.CAREER_SKILLS: _object_schema(
        properties={
            "career_id": _object_id(),
            "skill_id": _object_id(),
            "importance": _string(
                enum=["mandatory", "preferred", "optional"]
            ),
            "minimum_proficiency": _string(
                enum=["beginner", "intermediate", "advanced", "expert"]
            ),
            "weight": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 10,
            },
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=["career_id", "skill_id", "created_at", "updated_at"],
    ),

    CollectionName.SKILL_RELATIONSHIPS: _object_schema(
        properties={
            "source_skill_id": _object_id(),
            "target_skill_id": _object_id(),
            "relationship_type": _string(
                enum=[
                    "equivalent",
                    "related",
                    "prerequisite",
                    "complementary",
                    "transferable",
                ]
            ),
            "strength": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 1,
            },
            "bidirectional": {"bsonType": "bool"},
            "rationale": _string(max_length=1000),
            "source": _string(max_length=100),
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "source_skill_id",
            "target_skill_id",
            "relationship_type",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.CAREER_RECOMMENDATIONS: _object_schema(
        properties={
            "user_id": _object_id(),
            "career_id": _object_id(),
            "match_score": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 100,
            },
            "explanation": _string(max_length=5000),
            "matched_skill_ids": _object_id_array(),
            "missing_skill_ids": _object_id_array(),
            "created_at": _date(),
        },
        required=[
            "user_id",
            "career_id",
            "match_score",
            "created_at",
        ],
    ),

    CollectionName.SKILL_GAP_ANALYSES: _object_schema(
        properties={
            "user_id": _object_id(),
            "career_id": _object_id(),
            "existing_skill_ids": _object_id_array(),
            "missing_skill_ids": _object_id_array(),
            "transferable_skill_ids": _object_id_array(),
            "gap_score": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 100,
            },
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "user_id",
            "career_id",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.LEARNING_RESOURCES: _object_schema(
        properties={
            "title": _string(max_length=300),
            "description": _string(max_length=5000),
            "provider": _string(max_length=200),
            "url": _string(max_length=2048),
            "resource_type": _string(
                enum=[
                    "course",
                    "video",
                    "documentation",
                    "book",
                    "article",
                    "tutorial",
                    "project",
                    "other",
                ]
            ),
            "skill_ids": _object_id_array(),
            "difficulty": _string(
                enum=["beginner", "intermediate", "advanced", "expert"]
            ),
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=["title", "url", "created_at", "updated_at"],
    ),

    CollectionName.LEARNING_ROADMAPS: _object_schema(
        properties={
            "user_id": _object_id(),
            "target_career_id": _object_id(),
            "title": _string(max_length=300),
            "description": _string(max_length=5000),
            "steps": {
                "bsonType": "array",
                "items": {"bsonType": "object"},
            },
            "status": _string(
                enum=["not_started", "in_progress", "completed", "paused"]
            ),
            "progress_percentage": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 100,
            },
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "user_id",
            "target_career_id",
            "title",
            "steps",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.CAREER_TRANSITIONS: _object_schema(
        properties={
            "user_id": _object_id(),
            "source_career_id": _object_id(),
            "target_career_id": _object_id(),
            "path_career_ids": _object_id_array(),
            "required_skill_ids": _object_id_array(),
            "estimated_effort_hours": _number(minimum=0),
            "feasibility_score": {
                "bsonType": ["int", "long", "double", "decimal"],
                "minimum": 0,
                "maximum": 100,
            },
            "status": _string(
                enum=[
                    "draft",
                    "analyzed",
                    "in_progress",
                    "completed",
                    "cancelled",
                ]
            ),
            "created_at": _date(),
            "updated_at": _date(),
        },
        required=[
            "user_id",
            "source_career_id",
            "target_career_id",
            "created_at",
            "updated_at",
        ],
    ),

    CollectionName.AUDIT_LOGS: _object_schema(
        properties={
            "actor_id": _object_id(),
            "action": _string(max_length=150),
            "resource_type": _string(max_length=100),
            "resource_id": _string(max_length=100),
            "details": {"bsonType": "object"},
            "ip_address": _string(max_length=45),
            "created_at": _date(),
        },
        required=["action", "resource_type", "created_at"],
    ),
}


def get_collection_validator(
    collection_name: CollectionName,
) -> JSONSchema:
    """
    Retrieve a collection's MongoDB JSON Schema validator.

    Returns a deep copy so callers cannot mutate the canonical schema.
    """
    if not isinstance(collection_name, CollectionName):
        raise TypeError(
            "collection_name must be a valid CollectionName member."
        )

    import copy

    return copy.deepcopy(
        COLLECTION_VALIDATORS[collection_name]
    )


def get_all_collection_validators() -> dict[str, JSONSchema]:
    """Return independent validator definitions for all collections."""
    import copy

    return {
        collection_name.value: copy.deepcopy(schema)
        for collection_name, schema in COLLECTION_VALIDATORS.items()
    }


def validate_registry_completeness() -> None:
    """
    Ensure every registered collection has exactly one validator.

    Raises:
        RuntimeError: If a collection is missing a validator.
    """
    registered = set(CollectionName)
    validated = set(COLLECTION_VALIDATORS)

    missing = registered - validated
    unexpected = validated - registered

    if missing or unexpected:
        raise RuntimeError(
            "MongoDB validator registry mismatch. "
            f"Missing: {[item.value for item in missing]}; "
            f"Unexpected: {[item.value for item in unexpected]}"
        )

    for collection_name, schema in COLLECTION_VALIDATORS.items():
        if schema.get("bsonType") != "object":
            raise RuntimeError(
                f"Invalid root schema for {collection_name.value}."
            )
