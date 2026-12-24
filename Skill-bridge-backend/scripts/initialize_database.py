"""
SkillBridge AI - Database Initialization CLI Script

Creates/updates all 13 MongoDB collections, applies JSON Schema validators,
ensures all indexes, and verifies database structure.
Never prints credentials or connection strings.

Usage:
    python -m scripts.initialize_database
"""

from __future__ import annotations

import json
import sys

from app.core.logging import configure_logging
from app.database.initialize import initialize_database, verify_database_structure
from app.database.mongodb import close_mongo_connection, connect_to_mongo


def main() -> int:
    configure_logging()
    try:
        database = connect_to_mongo()
        summary = initialize_database(database)
        verification = verify_database_structure(database)
        print(
            json.dumps(
                {
                    "initialization": summary,
                    "verification": verification,
                },
                indent=2,
                default=str,
            )
        )
        return 0 if verification["is_valid"] else 1
    except Exception as exc:
        print(f"Database initialization failed: {type(exc).__name__}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
