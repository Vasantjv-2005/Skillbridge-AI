
import os
import sys
import logging
from typing import Any

from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import (
    CollectionInvalid,
    OperationFailure,
    PyMongoError,
)

load_dotenv()

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("MONGODB_DATABASE", "skillbridge_ai")

if not MONGODB_URI:
    raise RuntimeError("MONGODB_URI is missing from .env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

logger = logging.getLogger("skillbridge.database")


# --------------------------------------------------
# COLLECTION DEFINITIONS
# --------------------------------------------------

COLLECTIONS: dict[str, dict[str, Any]] = {

    "users": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["email", "password_hash", "created_at"],
                "properties": {
                    "email": {"bsonType": "string"},
                    "password_hash": {"bsonType": "string"},
                    "role": {
                        "bsonType": "string",
                        "enum": ["user", "admin"]
                    },
                    "is_active": {"bsonType": "bool"},
                    "created_at": {"bsonType": "date"},
                }
            }
        },
        "indexes": [
            ([("email", ASCENDING)], {"unique": True}),
            ([("role", ASCENDING)], {}),
            ([("is_active", ASCENDING)], {}),
        ],
    },

    "user_profiles": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "full_name": {"bsonType": "string"},
                    "education": {"bsonType": "array"},
                    "experience": {"bsonType": "array"},
                    "location": {"bsonType": "string"},
                }
            }
        },
        "indexes": [
            ([("user_id", ASCENDING)], {"unique": True}),
        ],
    },

    "skills": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["name", "category"],
                "properties": {
                    "name": {"bsonType": "string"},
                    "normalized_name": {"bsonType": "string"},
                    "category": {"bsonType": "string"},
                    "description": {"bsonType": "string"},
                    "aliases": {"bsonType": "array"},
                }
            }
        },
        "indexes": [
            ([("normalized_name", ASCENDING)], {"unique": True}),
            ([("category", ASCENDING)], {}),
        ],
    },

    "user_skills": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id", "skill_id"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "skill_id": {"bsonType": "objectId"},
                    "proficiency": {
                        "bsonType": "string",
                        "enum": [
                            "beginner",
                            "intermediate",
                            "advanced",
                            "expert"
                        ]
                    },
                    "years_of_experience": {"bsonType": ["double", "int"]},
                }
            }
        },
        "indexes": [
            (
                [("user_id", ASCENDING), ("skill_id", ASCENDING)],
                {"unique": True}
            ),
            ([("skill_id", ASCENDING)], {}),
        ],
    },

    "careers": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["title", "normalized_title"],
                "properties": {
                    "title": {"bsonType": "string"},
                    "normalized_title": {"bsonType": "string"},
                    "description": {"bsonType": "string"},
                    "industry": {"bsonType": "string"},
                    "seniority_level": {"bsonType": "string"},
                    "is_active": {"bsonType": "bool"},
                }
            }
        },
        "indexes": [
            ([("normalized_title", ASCENDING)], {"unique": True}),
            ([("industry", ASCENDING)], {}),
        ],
    },

    "career_skills": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["career_id", "skill_id", "importance"],
                "properties": {
                    "career_id": {"bsonType": "objectId"},
                    "skill_id": {"bsonType": "objectId"},
                    "importance": {
                        "bsonType": "string",
                        "enum": ["mandatory", "preferred", "optional"]
                    },
                    "minimum_proficiency": {"bsonType": "string"},
                }
            }
        },
        "indexes": [
            (
                [("career_id", ASCENDING), ("skill_id", ASCENDING)],
                {"unique": True}
            ),
            ([("skill_id", ASCENDING)], {}),
        ],
    },

    "skill_relationships": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["source_skill_id", "target_skill_id", "relationship_type"],
                "properties": {
                    "source_skill_id": {"bsonType": "objectId"},
                    "target_skill_id": {"bsonType": "objectId"},
                    "relationship_type": {"bsonType": "string"},
                    "strength": {"bsonType": ["double", "int"]},
                }
            }
        },
        "indexes": [
            (
                [
                    ("source_skill_id", ASCENDING),
                    ("target_skill_id", ASCENDING)
                ],
                {"unique": True}
            ),
            ([("target_skill_id", ASCENDING)], {}),
        ],
    },

    "career_recommendations": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id", "career_id", "created_at"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "career_id": {"bsonType": "objectId"},
                    "match_score": {"bsonType": ["double", "int"]},
                    "explanation": {"bsonType": "string"},
                    "created_at": {"bsonType": "date"},
                }
            }
        },
        "indexes": [
            ([("user_id", ASCENDING), ("created_at", DESCENDING)], {}),
            ([("career_id", ASCENDING)], {}),
        ],
    },

    "skill_gap_analyses": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id", "target_career_id"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "target_career_id": {"bsonType": "objectId"},
                    "existing_skills": {"bsonType": "array"},
                    "transferable_skills": {"bsonType": "array"},
                    "missing_skills": {"bsonType": "array"},
                    "analysis_status": {"bsonType": "string"},
                }
            }
        },
        "indexes": [
            ([("user_id", ASCENDING), ("target_career_id", ASCENDING)], {}),
        ],
    },

    "learning_resources": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["title", "url"],
                "properties": {
                    "title": {"bsonType": "string"},
                    "url": {"bsonType": "string"},
                    "skill_id": {"bsonType": "objectId"},
                    "provider": {"bsonType": "string"},
                    "difficulty": {"bsonType": "string"},
                }
            }
        },
        "indexes": [
            ([("skill_id", ASCENDING)], {}),
        ],
    },

    "learning_roadmaps": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id", "target_career_id"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "target_career_id": {"bsonType": "objectId"},
                    "milestones": {"bsonType": "array"},
                    "status": {"bsonType": "string"},
                    "created_at": {"bsonType": "date"},
                }
            }
        },
        "indexes": [
            ([("user_id", ASCENDING), ("status", ASCENDING)], {}),
        ],
    },

    "career_transitions": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["user_id", "target_career_id"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "current_career_id": {"bsonType": "objectId"},
                    "target_career_id": {"bsonType": "objectId"},
                    "status": {"bsonType": "string"},
                    "created_at": {"bsonType": "date"},
                }
            }
        },
        "indexes": [
            ([("user_id", ASCENDING), ("status", ASCENDING)], {}),
        ],
    },

    "audit_logs": {
        "validator": {
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["action", "created_at"],
                "properties": {
                    "user_id": {"bsonType": "objectId"},
                    "action": {"bsonType": "string"},
                    "details": {"bsonType": "object"},
                    "ip_address": {"bsonType": "string"},
                    "created_at": {"bsonType": "date"},
                }
            }
        },
        "indexes": [
            ([("created_at", DESCENDING)], {}),
            ([("user_id", ASCENDING), ("created_at", DESCENDING)], {}),
        ],
    },
}


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

def create_database() -> None:

    client = MongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=10000,
        connectTimeoutMS=10000,
        appname="SkillBridgeAI",
    )

    try:
        client.admin.command("ping")
        logger.info("MongoDB Atlas connection successful")

        database = client[DATABASE_NAME]

        existing = set(database.list_collection_names())

        for name, config in COLLECTIONS.items():

            if name not in existing:
                try:
                    database.create_collection(
                        name,
                        validator=config["validator"],
                        validationLevel="strict",
                        validationAction="error",
                    )
                    logger.info("Created collection: %s", name)

                except CollectionInvalid:
                    logger.info("Collection already exists: %s", name)

            else:
                logger.info("Collection already exists: %s", name)

            # Create indexes
            collection = database[name]

            for keys, options in config["indexes"]:
                collection.create_index(keys, **options)

            logger.info("Indexes verified for: %s", name)

        logger.info("--------------------------------")
        logger.info("DATABASE INITIALIZATION COMPLETE")
        logger.info("Database: %s", DATABASE_NAME)
        logger.info("Collections configured: %s", len(COLLECTIONS))
        logger.info("--------------------------------")

        logger.info(
            "Collections in database: %s",
            database.list_collection_names()
        )

    except PyMongoError:
        logger.exception("MongoDB initialization failed")
        raise

    finally:
        client.close()


if __name__ == "__main__":
    try:
        create_database()
    except Exception:
        sys.exit(1)
