"""
SkillBridge AI - Shared Pytest Fixtures

Configures safe test-only environment variables BEFORE importing app modules,
provides an isolated in-memory MongoDB double supporting the repository layer's
query/update operators, and builds FastAPI TestClient fixtures.
"""

from __future__ import annotations

import copy
import os
import re
from io import BytesIO
from typing import Any

# Configure isolated test settings before app.core.config is imported.
os.environ["APP_ENV"] = "testing"
os.environ["MONGODB_URI"] = "mongodb://localhost:27017"
os.environ["MONGODB_DB_NAME"] = "skillbridge_test"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-for-unit-tests-only-32plus-chars!!"
os.environ["ENABLE_API_DOCS"] = "true"
os.environ["CORS_ORIGINS"] = "[]"
os.environ["TRUSTED_HOSTS"] = "[\"localhost\",\"127.0.0.1\",\"testserver\"]"

import pytest
from bson import ObjectId
from docx import Document
from fastapi.testclient import TestClient
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.core.config import get_settings

get_settings.cache_clear()

from app.core.constants import UserRole, UserStatus
from app.core.security import create_access_token, hash_password
from app.database.collections import CollectionName
from app.main import create_app
from app.utils.datetime_utils import utc_now


def _get_nested(doc: dict[str, Any], dotted_key: str) -> Any:
    current: Any = doc
    for part in dotted_key.split("."):
        if isinstance(current, dict):
            current = current.get(part)
        elif isinstance(current, list):
            collected = []
            for item in current:
                if isinstance(item, dict) and part in item:
                    collected.append(item[part])
            return collected
        else:
            return None
    return current


def _set_nested(doc: dict[str, Any], dotted_key: str, value: Any) -> None:
    parts = dotted_key.split(".")
    current: dict[str, Any] = doc
    for part in parts[:-1]:
        if part not in current or not isinstance(current[part], dict):
            current[part] = {}
        current = current[part]
    current[parts[-1]] = copy.deepcopy(value)


def _match_condition(doc: dict[str, Any], query: dict[str, Any]) -> bool:
    for key, expected in query.items():
        if key == "$or":
            if not any(_match_condition(doc, sub) for sub in expected):
                return False
            continue
        if key == "$and":
            if not all(_match_condition(doc, sub) for sub in expected):
                return False
            continue

        actual = _get_nested(doc, key)

        if isinstance(expected, dict):
            for op, operand in expected.items():
                if op == "$in":
                    if isinstance(actual, list):
                        if not any(item in operand for item in actual):
                            return False
                    elif actual not in operand:
                        return False
                elif op == "$ne":
                    if actual == operand:
                        return False
                elif op == "$gte":
                    if actual is None or actual < operand:
                        return False
                elif op == "$lte":
                    if actual is None or actual > operand:
                        return False
                elif op == "$regex":
                    flags = re.IGNORECASE if "i" in expected.get("$options", "") else 0
                    pattern = re.compile(operand, flags)
                    if isinstance(actual, list):
                        if not any(isinstance(item, str) and pattern.search(item) for item in actual):
                            return False
                    elif not isinstance(actual, str) or not pattern.search(actual):
                        return False
                elif op == "$options":
                    continue
                else:
                    raise NotImplementedError(f"Unsupported query operator: {op}")
        else:
            if isinstance(actual, list) and not isinstance(expected, list):
                if expected not in actual:
                    return False
            elif actual != expected:
                return False
    return True


def _apply_projection(doc: dict[str, Any], projection: dict[str, int] | None) -> dict[str, Any]:
    copied = copy.deepcopy(doc)
    if not projection:
        return copied
    excludes = [k for k, v in projection.items() if v == 0 and k != "_id"]
    includes = [k for k, v in projection.items() if v == 1]
    if includes:
        result: dict[str, Any] = {}
        if projection.get("_id", 1) != 0 and "_id" in copied:
            result["_id"] = copied["_id"]
        for key in includes:
            if key in copied:
                result[key] = copied[key]
        return result
    for key in excludes:
        copied.pop(key, None)
    if projection.get("_id") == 0:
        copied.pop("_id", None)
    return copied


class _InsertOneResult:
    def __init__(self, inserted_id: ObjectId) -> None:
        self.inserted_id = inserted_id


class _UpdateResult:
    def __init__(self, modified_count: int) -> None:
        self.modified_count = modified_count


class _DeleteResult:
    def __init__(self, deleted_count: int) -> None:
        self.deleted_count = deleted_count


class InMemoryCursor:
    def __init__(self, docs: list[dict[str, Any]]) -> None:
        self._docs = docs

    def sort(self, spec: list[tuple[str, int]]) -> InMemoryCursor:
        for field, direction in reversed(spec):
            reverse = direction < 0
            self._docs.sort(
                key=lambda d: (d.get(field) is None, str(d.get(field, "")).lower() if isinstance(d.get(field), str) else d.get(field)),
                reverse=reverse,
            )
        return self

    def skip(self, count: int) -> InMemoryCursor:
        self._docs = self._docs[count:]
        return self

    def limit(self, count: int) -> InMemoryCursor:
        if count > 0:
            self._docs = self._docs[:count]
        return self

    def __iter__(self):
        return iter(self._docs)


class InMemoryCollection:
    """Minimal synchronous MongoDB collection test double."""

    def __init__(self, name: str, unique_keys: list[tuple[str, ...]] | None = None) -> None:
        self.name = name
        self._docs: list[dict[str, Any]] = []
        self._unique_keys = unique_keys or []

    def _check_unique(self, candidate: dict[str, Any], exclude_id: ObjectId | None = None) -> None:
        for key_tuple in self._unique_keys:
            cand_vals = tuple(_get_nested(candidate, k) for k in key_tuple)
            if any(v is None for v in cand_vals):
                continue
            for existing in self._docs:
                if exclude_id is not None and existing.get("_id") == exclude_id:
                    continue
                if tuple(_get_nested(existing, k) for k in key_tuple) == cand_vals:
                    raise DuplicateKeyError(f"Duplicate key on {self.name}: {key_tuple}")

    def find_one(
        self,
        query: dict[str, Any] | None = None,
        projection: dict[str, int] | None = None,
    ) -> dict[str, Any] | None:
        filt = query or {}
        for doc in self._docs:
            if _match_condition(doc, filt):
                return _apply_projection(doc, projection)
        return None

    def find(
        self,
        query: dict[str, Any] | None = None,
        projection: dict[str, int] | None = None,
    ) -> InMemoryCursor:
        filt = query or {}
        matched = [
            _apply_projection(doc, projection)
            for doc in self._docs
            if _match_condition(doc, filt)
        ]
        return InMemoryCursor(matched)

    def count_documents(self, query: dict[str, Any] | None = None) -> int:
        filt = query or {}
        return sum(1 for doc in self._docs if _match_condition(doc, filt))

    def insert_one(self, document: dict[str, Any]) -> _InsertOneResult:
        doc = copy.deepcopy(document)
        doc.setdefault("_id", ObjectId())
        self._check_unique(doc)
        self._docs.append(doc)
        return _InsertOneResult(doc["_id"])

    def _apply_update(self, doc: dict[str, Any], update: dict[str, Any], is_insert: bool, filt: dict[str, Any]) -> None:
        if is_insert and "$setOnInsert" in update:
            for k, v in update["$setOnInsert"].items():
                _set_nested(doc, k, v)
        if "$set" in update:
            for k, v in update["$set"].items():
                if ".$." in k:
                    arr_field, sub_field = k.split(".$.", 1)
                    match_key = f"{arr_field}.resume_id"
                    match_val = filt.get(match_key)
                    for item in doc.get(arr_field, []):
                        if item.get("resume_id") == match_val:
                            item[sub_field] = copy.deepcopy(v)
                else:
                    _set_nested(doc, k, v)
        if "$inc" in update:
            for k, v in update["$inc"].items():
                doc[k] = doc.get(k, 0) + v
        if "$push" in update:
            for k, v in update["$push"].items():
                doc.setdefault(k, []).append(copy.deepcopy(v))
        if "$pull" in update:
            for k, condition in update["$pull"].items():
                if isinstance(condition, dict):
                    doc[k] = [
                        item for item in doc.get(k, [])
                        if not _match_condition(item, condition)
                    ]

    def find_one_and_update(
        self,
        filt: dict[str, Any],
        update: dict[str, Any],
        *,
        upsert: bool = False,
        projection: dict[str, int] | None = None,
        return_document: ReturnDocument = ReturnDocument.BEFORE,
    ) -> dict[str, Any] | None:
        for idx, doc in enumerate(self._docs):
            if _match_condition(doc, filt):
                before = copy.deepcopy(doc)
                candidate = copy.deepcopy(doc)
                self._apply_update(candidate, update, is_insert=False, filt=filt)
                self._check_unique(candidate, exclude_id=doc["_id"])
                self._docs[idx] = candidate
                chosen = candidate if return_document == ReturnDocument.AFTER else before
                return _apply_projection(chosen, projection)

        if not upsert:
            return None

        new_doc: dict[str, Any] = {"_id": ObjectId()}
        self._apply_update(new_doc, update, is_insert=True, filt=filt)
        self._check_unique(new_doc)
        self._docs.append(new_doc)
        if return_document == ReturnDocument.AFTER:
            return _apply_projection(new_doc, projection)
        return None

    def update_one(self, filt: dict[str, Any], update: dict[str, Any]) -> _UpdateResult:
        for idx, doc in enumerate(self._docs):
            if _match_condition(doc, filt):
                candidate = copy.deepcopy(doc)
                self._apply_update(candidate, update, is_insert=False, filt=filt)
                self._check_unique(candidate, exclude_id=doc["_id"])
                self._docs[idx] = candidate
                return _UpdateResult(1)
        return _UpdateResult(0)

    def delete_one(self, filt: dict[str, Any]) -> _DeleteResult:
        for idx, doc in enumerate(self._docs):
            if _match_condition(doc, filt):
                self._docs.pop(idx)
                return _DeleteResult(1)
        return _DeleteResult(0)


class InMemoryDatabase:
    """In-memory MongoDB Database fake exposing all 13 canonical collections."""

    def __init__(self) -> None:
        self.name = "skillbridge_test"
        unique_map: dict[str, list[tuple[str, ...]]] = {
            CollectionName.USERS.value: [("email",)],
            CollectionName.USER_PROFILES.value: [("user_id",)],
            CollectionName.SKILLS.value: [("normalized_name",)],
            CollectionName.USER_SKILLS.value: [("user_id", "skill_id")],
            CollectionName.CAREERS.value: [("normalized_title",)],
            CollectionName.CAREER_SKILLS.value: [("career_id", "skill_id")],
            CollectionName.SKILL_RELATIONSHIPS.value: [
                ("source_skill_id", "target_skill_id", "relationship_type")
            ],
            CollectionName.LEARNING_RESOURCES.value: [("url",)],
        }
        self._collections: dict[str, InMemoryCollection] = {
            c.value: InMemoryCollection(c.value, unique_map.get(c.value))
            for c in CollectionName
        }

    def get_collection(self, name: str) -> InMemoryCollection:
        return self._collections[name]

    def __getitem__(self, name: str) -> InMemoryCollection:
        return self._collections[name]

    def list_collection_names(self) -> list[str]:
        return list(self._collections.keys())


@pytest.fixture
def fake_db(monkeypatch: pytest.MonkeyPatch) -> InMemoryDatabase:
    """Provide a fresh isolated in-memory database patched into database access points."""
    db = InMemoryDatabase()

    # Patch isinstance check inside collections.get_collection for the test double.
    import app.database.collections as collections_mod
    import app.database.mongodb as mongo_mod

    monkeypatch.setattr(
        collections_mod,
        "get_collection",
        lambda database, collection_name: database.get_collection(collection_name.value),
    )
    monkeypatch.setattr(mongo_mod, "get_database", lambda: db)
    monkeypatch.setattr(
        mongo_mod,
        "check_database_health",
        lambda: {"status": "connected", "database": db.name, "healthy": True},
    )

    # Also patch get_database imported directly into endpoints/dependencies
    import app.api.v1.endpoints.auth as ep_auth
    import app.api.v1.endpoints.career_graph as ep_graph
    import app.api.v1.endpoints.careers as ep_careers
    import app.api.v1.endpoints.health as ep_health
    import app.api.v1.endpoints.learning as ep_learning
    import app.api.v1.endpoints.profiles as ep_profiles
    import app.api.v1.endpoints.recommendations as ep_recommendations
    import app.api.v1.endpoints.resumes as ep_resumes
    import app.api.v1.endpoints.skill_gaps as ep_skill_gaps
    import app.api.v1.endpoints.skills as ep_skills
    import app.api.v1.endpoints.transitions as ep_transitions
    import app.api.v1.endpoints.users as ep_users
    import app.dependencies.authentication as dep_auth
    import app.integrations.external_data.data_source_manager as dsm_mod
    import app.repositories.audit_repository as r_audit
    import app.repositories.base as r_base
    import app.repositories.career_repository as r_career
    import app.repositories.learning_repository as r_learning
    import app.repositories.resume_repository as r_resume
    import app.repositories.skill_repository as r_skill
    import scripts.seed_careers as s_careers
    import scripts.seed_skill_relationships as s_rels
    import scripts.seed_skills as s_skills

    for mod in (
        ep_auth,
        ep_graph,
        ep_careers,
        ep_learning,
        ep_profiles,
        ep_recommendations,
        ep_resumes,
        ep_skill_gaps,
        ep_skills,
        ep_transitions,
        ep_users,
        dep_auth,
    ):
        monkeypatch.setattr(mod, "get_database", lambda: db)

    monkeypatch.setattr(
        ep_health,
        "check_database_health",
        lambda: {"status": "connected", "database": db.name, "healthy": True},
    )

    for repo_mod in (
        r_audit,
        r_base,
        r_career,
        r_learning,
        r_resume,
        r_skill,
        dsm_mod,
        s_skills,
        s_careers,
        s_rels,
    ):
        monkeypatch.setattr(
            repo_mod,
            "get_collection",
            lambda database, collection_name: database.get_collection(collection_name.value),
        )

    return db


@pytest.fixture
def client(fake_db: InMemoryDatabase) -> TestClient:
    """Return a FastAPI TestClient wired to the isolated in-memory database."""
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client


def create_seeded_user(
    db: InMemoryDatabase,
    *,
    email: str,
    password: str = "StrongPass!2026",
    role: UserRole = UserRole.USER,
    status: UserStatus = UserStatus.ACTIVE,
) -> tuple[dict[str, Any], dict[str, str]]:
    """Insert a user directly into fake_db and return (user_doc, auth_headers)."""
    now = utc_now()
    res = db[CollectionName.USERS.value].insert_one(
        {
            "email": email.lower(),
            "password_hash": hash_password(password),
            "role": role.value,
            "status": status.value,
            "is_email_verified": True,
            "token_version": 0,
            "created_at": now,
            "updated_at": now,
        }
    )
    user_doc = db[CollectionName.USERS.value].find_one({"_id": res.inserted_id})
    token = create_access_token(subject=str(res.inserted_id), token_version=0)
    return user_doc, {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(fake_db: InMemoryDatabase) -> dict[str, str]:
    _, headers = create_seeded_user(
        fake_db,
        email="admin@example.com",
        role=UserRole.ADMIN,
    )
    return headers


@pytest.fixture
def user_headers(fake_db: InMemoryDatabase) -> dict[str, str]:
    _, headers = create_seeded_user(
        fake_db,
        email="user@example.com",
        role=UserRole.USER,
    )
    return headers


def make_docx_bytes(lines: list[str]) -> bytes:
    """Create a valid minimal DOCX file in memory for resume pipeline tests."""
    doc = Document()
    for line in lines:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


def make_minimal_pdf_bytes(text: str = "Python SQL Docker") -> bytes:
    """Create a valid minimal single-page PDF containing extractable ASCII text."""
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    stream_body = f"BT /F1 12 Tf 50 750 Td ({escaped}) Tj ET".encode("latin-1")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        b"4 0 obj\n<< /Length " + str(len(stream_body)).encode("ascii") + b" >>\nstream\n" + stream_body + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ]

    output = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(output))
        output.extend(obj)

    xref_offset = len(output)
    output.extend(f"xref\n0 {len(offsets)}\n".encode("ascii"))
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode("ascii"))

    output.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii")
    )
    return bytes(output)
