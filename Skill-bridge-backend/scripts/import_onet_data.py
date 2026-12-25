"""
SkillBridge AI - O*NET Data Import CLI Script

Imports O*NET occupations (and optional skill elements) via O*NET Web Services v2.0.
Requires ONET_API_KEY in environment/.env.
License: U.S. Department of Labor O*NET (CC BY 4.0 attribution required).
Geography: United States.

Usage:
    python -m scripts.import_onet_data --keyword "software developer" --max-items 10
"""

from __future__ import annotations

import argparse
import json
import sys

from app.core.logging import configure_logging
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.integrations.external_data.data_source_manager import DataSourceManager


def main() -> int:
    parser = argparse.ArgumentParser(description="Import O*NET v2.0 occupations.")
    parser.add_argument("--keyword", required=True, help="Search keyword.")
    parser.add_argument("--max-items", type=int, default=10)
    parser.add_argument(
        "--fetch-details",
        action="store_true",
        help="Fetch occupation details and linked skill elements.",
    )
    args = parser.parse_args()

    configure_logging()
    try:
        db = connect_to_mongo()
        manager = DataSourceManager(db)
        if not manager.onet_client.is_configured:
            print(
                "O*NET import skipped: ONET_API_KEY is not configured in environment.",
                file=sys.stderr,
            )
            return 2

        summary = manager.import_onet_occupations(
            keyword=args.keyword,
            max_items=args.max_items,
            fetch_details=args.fetch_details,
        )
        print(json.dumps(summary, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"O*NET import failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
