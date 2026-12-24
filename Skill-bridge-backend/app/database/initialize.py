
"""
SkillBridge AI - Database Initialization

Creates application collections, applies MongoDB JSON Schema validators,
and ensures all configured indexes exist.

This module uses synchronous PyMongo APIs.
Run initialization explicitly during application startup.
"""

from __future__ import annotations

import logging
from typing import Any

from pymongo.database import Database
from pymongo.errors import CollectionInvalid, PyMongoError

from app.database.collections import (
    DATABASE_COLLECTIONS,
    CollectionName,
)
from app.database.indexes import (
    INDEX_DEFINITIONS,
    create_all_indexes,
    validate_index_registry,
)
from app.database.validators import (
    COLLECTION_VALIDATORS,
    validate_registry_completeness,
)

logger = logging.getLogger(__name__)


def _collection_exists(database: Database, name: str) -> bool:
    """Check whether a collection exists."""
    return name in database.list_collection_names()


def _create_collection_with_validator(
    database: Database,
    collection_name: CollectionName,
) -> None:
    """Create a collection or update its existing validator."""
    name = collection_name.value
    validator: dict[str, Any] = COLLECTION_VALIDATORS[collection_name]

    if not _collection_exists(database, name):
        try:
            database.create_collection(
                name,
                validator={
                    "$jsonSchema": validator,
                },
                validationLevel="strict",
                validationAction="error",
            )

            logger.info("MongoDB collection created: %s", name)
            return

        except CollectionInvalid:
            # Another initializer may have created the collection
            # between the existence check and create_collection call.
            logger.info(
                "Collection already exists during initialization: %s",
                name,
            )

    database.command(
        {
            "collMod": name,
            "validator": {
                "$jsonSchema": validator,
            },
            "validationLevel": "strict",
            "validationAction": "error",
        }
    )

    logger.info("MongoDB validator applied: %s", name)


def initialize_collections(database: Database) -> list[str]:
    """
    Create all registered collections and apply their validators.

    Existing collections retain their documents. Their validators
    are updated to the current application schema.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    validate_registry_completeness()

    initialized: list[str] = []

    for collection_name in CollectionName:
        _create_collection_with_validator(
            database,
            collection_name,
        )
        initialized.append(collection_name.value)

    logger.info(
        "MongoDB collection initialization completed: %s collections",
        len(initialized),
    )

    return initialized


def initialize_database(database: Database) -> dict[str, Any]:
    """
    Perform complete database initialization.

    Steps:
    1. Validate collection and index registries.
    2. Create collections and apply validators.
    3. Create all configured indexes.
    4. Return an initialization summary.

    Note:
        MongoDB does not provide one transaction covering collection
        creation, collMod, and index creation. A failure can leave
        earlier successful operations in place. Initialization is
        designed to be safely rerunnable.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    validate_registry_completeness()
    validate_index_registry()

    try:
        collections = initialize_collections(database)
        indexes = create_all_indexes(database)

        summary = {
            "database": database.name,
            "collections_initialized": len(collections),
            "collection_names": collections,
            "indexes_created_or_ensured": sum(
                len(index_names)
                for index_names in indexes.values()
            ),
            "indexes_by_collection": indexes,
            "status": "success",
        }

        logger.info(
            "SkillBridge AI database initialization successful: %s",
            database.name,
        )

        return summary

    except PyMongoError:
        logger.exception(
            "SkillBridge AI database initialization failed: %s",
            database.name,
        )
        raise


def verify_database_structure(database: Database) -> dict[str, Any]:
    """
    Verify that all expected collections and named indexes exist.

    This checks structural presence, not whether every existing
    document conforms to the current validation schema.
    """
    if not isinstance(database, Database):
        raise TypeError("database must be a valid PyMongo Database instance.")

    existing_collections = set(database.list_collection_names())

    missing_collections = [
        name
        for name in DATABASE_COLLECTIONS
        if name not in existing_collections
    ]

    missing_indexes: dict[str, list[str]] = {}

    for collection_name, definitions in INDEX_DEFINITIONS.items():
        existing_indexes = {
            index["name"]
            for index in database[collection_name.value].list_indexes()
        }

        missing = [
            definition.name
            for definition in definitions
            if definition.name not in existing_indexes
        ]

        if missing:
            missing_indexes[collection_name.value] = missing

    return {
        "database": database.name,
        "is_valid": not missing_collections and not missing_indexes,
        "missing_collections": missing_collections,
        "missing_indexes": missing_indexes,
    }
