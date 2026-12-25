"""
SkillBridge AI - ESCO Data Import CLI Script

Imports ESCO occupations and/or skills via the official European Commission API.
License: European Commission reuse notice (CC BY 4.0 attribution required).
Geography: European Union.

Usage:
    python -m scripts.import_esco_data --query "software developer" --type occupation --max-items 10
    python -m scripts.import_esco_data --query "python" --type skill --max-items 20
"""

from __future__ import annotations

import argparse
import json
import sys

from app.core.logging import configure_logging
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.integrations.external_data.data_source_manager import DataSourceManager


def main() -> int:
    parser = argparse.ArgumentParser(description="Import ESCO occupations or skills.")
    parser.add_argument("--query", required=True, help="Search keyword.")
    parser.add_argument(
        "--type",
        dest="entity_type",
        choices=["occupation", "skill"],
        default="occupation",
    )
    parser.add_argument("--max-items", type=int, default=10)
    parser.add_argument(
        "--fetch-details",
        action="store_true",
        help="Fetch occupation essential/optional skills (extra API requests).",
    )
    args = parser.parse_args()

    configure_logging()
    try:
        db = connect_to_mongo()
        manager = DataSourceManager(db)
        if args.entity_type == "skill":
            summary = manager.import_esco_skills(
                query=args.query,
                max_items=args.max_items,
            )
        else:
            summary = manager.import_esco_occupations(
                query=args.query,
                max_items=args.max_items,
                fetch_details=args.fetch_details,
            )
        print(json.dumps(summary, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"ESCO import failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
