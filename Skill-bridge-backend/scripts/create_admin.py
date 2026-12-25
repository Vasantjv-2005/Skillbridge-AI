"""
SkillBridge AI - Secure Admin Account Provisioning Script

Creates an administrator account using environment variables or interactive
prompts. Never hardcodes credentials, prints passwords, or logs secrets.

Usage:
    # Interactive:
    python -m scripts.create_admin

    # Non-interactive via environment variables:
    ADMIN_EMAIL=admin@yourdomain.com ADMIN_PASSWORD=... python -m scripts.create_admin
"""

from __future__ import annotations

import getpass
import json
import os
import sys

from pymongo.database import Database

from app.core.config import settings
from app.core.constants import AuditAction, UserRole, UserStatus
from app.core.logging import configure_logging
from app.core.security import hash_password
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.repositories.profile_repository import ProfileRepository
from app.repositories.user_repository import UserRepository
from app.services.audit_service import AuditService
from app.utils.validators import normalize_email, validate_password_strength


def create_admin_account(
    database: Database,
    *,
    email: str,
    password: str,
    full_name: str | None = None,
) -> dict[str, str]:
    """
    Create an admin user idempotently. Never returns or logs password hashes.
    """
    normalized_email = normalize_email(email)
    validate_password_strength(password, min_length=settings.PASSWORD_MIN_LENGTH)

    users = UserRepository(database)
    existing = users.find_by_email(normalized_email)
    if existing is not None:
        return {
            "status": "already_exists",
            "user_id": str(existing["_id"]),
            "email": normalized_email,
            "role": str(existing.get("role")),
        }

    password_hash = hash_password(password)
    created = users.create_user(
        email=normalized_email,
        password_hash=password_hash,
        role=UserRole.ADMIN.value,
        status=UserStatus.ACTIVE.value,
        is_email_verified=True,
    )

    if full_name and full_name.strip():
        ProfileRepository(database).upsert_by_user_id(
            created["_id"],
            {"full_name": full_name.strip()},
        )

    AuditService(database).record(
        AuditAction.ADMIN_ACTION,
        resource_type="user",
        actor_id=created["_id"],
        resource_id=str(created["_id"]),
        details={"operation": "provision_admin_cli"},
    )

    return {
        "status": "created",
        "user_id": str(created["_id"]),
        "email": normalized_email,
        "role": UserRole.ADMIN.value,
    }


def main() -> int:
    configure_logging()
    email = os.getenv("ADMIN_EMAIL") or input("Admin email: ").strip()
    full_name = os.getenv("ADMIN_FULL_NAME") or None
    password = os.getenv("ADMIN_PASSWORD")
    if not password:
        password = getpass.getpass("Admin password (hidden): ")
        confirm = getpass.getpass("Confirm admin password: ")
        if password != confirm:
            print("Error: passwords do not match.", file=sys.stderr)
            return 1

    try:
        db = connect_to_mongo()
        result = create_admin_account(
            db,
            email=email,
            password=password,
            full_name=full_name,
        )
        print(json.dumps(result, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"Admin provisioning failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
