"""
SkillBridge AI - External Data Source Manager

Normalizes occupation and skill payloads from ESCO and O*NET into
SkillBridge AI's MongoDB schema while preserving source identifiers,
versioning, license attribution, and idempotency (preventing duplicates).
"""

from __future__ import annotations

from typing import Any

from pymongo.database import Database

from app.ai.classification.skill_classifier import SkillClassifier
from app.core.constants import (
    AuditAction,
    ESCO_SOURCE_NAME,
    ONET_SOURCE_NAME,
    SkillProficiency,
    SkillRequirementType,
)
from app.database.collections import CollectionName, get_collection
from app.integrations.external_data.esco_client import (
    ESCO_GEOGRAPHY,
    ESCO_LICENSE,
    ESCOClient,
)
from app.integrations.external_data.onet_client import (
    ONET_API_VERSION,
    ONET_GEOGRAPHY,
    ONET_LICENSE,
    ONetClient,
)
from app.services.audit_service import AuditService
from app.utils.datetime_utils import utc_now
from app.utils.validators import normalize_key, normalize_whitespace


def _extract_esco_label(value: Any) -> str:
    if isinstance(value, str):
        return normalize_whitespace(value)
    if isinstance(value, dict):
        if "en" in value and isinstance(value["en"], str):
            return normalize_whitespace(value["en"])
        literal = value.get("literal")
        if isinstance(literal, str):
            return normalize_whitespace(literal)
    return ""


def normalize_esco_skill(item: dict[str, Any], *, version: str) -> dict[str, Any] | None:
    """Map an ESCO skill payload to SkillBridge's canonical skill structure."""
    title = _extract_esco_label(item.get("title") or item.get("preferredLabel"))
    if not title:
        return None
    normalized_name = normalize_key(title)
    if not normalized_name:
        return None

    desc_raw = item.get("description")
    description = (
        _extract_esco_label(desc_raw)
        if isinstance(desc_raw, (str, dict))
        else None
    )
    classifier = SkillClassifier()
    category = classifier.classify(title).category.value

    return {
        "name": title[:150],
        "normalized_name": normalized_name[:150],
        "category": category,
        "description": (description or "")[:2000] or None,
        "aliases": [],
        "source": f"{ESCO_SOURCE_NAME}:{version}",
        "external_id": str(item.get("uri") or item.get("code") or ""),
        "geography": ESCO_GEOGRAPHY,
        "license": ESCO_LICENSE,
        "is_active": True,
    }


def normalize_esco_occupation(item: dict[str, Any], *, version: str) -> dict[str, Any] | None:
    """Map an ESCO occupation payload to SkillBridge's career document structure."""
    title = _extract_esco_label(item.get("title") or item.get("preferredLabel"))
    if not title:
        return None
    normalized_title = normalize_key(title)
    if not normalized_title:
        return None

    desc_raw = item.get("description")
    description = _extract_esco_label(desc_raw) if isinstance(desc_raw, (str, dict)) else ""
    if not description:
        description = f"ESCO occupation profile imported from version {version}."

    alt_labels_raw = item.get("alternativeLabel")
    alt_titles: list[str] = []
    if isinstance(alt_labels_raw, dict) and isinstance(alt_labels_raw.get("en"), list):
        alt_titles = [normalize_whitespace(x) for x in alt_labels_raw["en"] if isinstance(x, str)]
    elif isinstance(alt_labels_raw, list):
        alt_titles = [normalize_whitespace(x) for x in alt_labels_raw if isinstance(x, str)]

    code = item.get("code") or item.get("uri") or ""
    return {
        "title": title[:200],
        "normalized_title": normalized_title[:200],
        "description": description[:5000],
        "career_code": str(code)[:100] if code else None,
        "alternative_titles": list(dict.fromkeys(alt_titles))[:30],
        "source": ESCO_SOURCE_NAME,
        "source_version": version,
        "external_id": str(item.get("uri") or code),
        "geography": ESCO_GEOGRAPHY,
        "license": ESCO_LICENSE,
        "is_active": True,
    }


def normalize_onet_occupation(item: dict[str, Any]) -> dict[str, Any] | None:
    """Map an O*NET v2.0 occupation JSON record to SkillBridge's career structure."""
    title = normalize_whitespace(str(item.get("title") or ""))
    soc_code = normalize_whitespace(str(item.get("code") or ""))
    if not title:
        return None
    normalized_title = normalize_key(title)
    if not normalized_title:
        return None

    description = normalize_whitespace(str(item.get("description") or ""))
    if not description:
        description = f"O*NET occupation record ({soc_code or 'unassigned SOC code'})."

    return {
        "title": title[:200],
        "normalized_title": normalized_title[:200],
        "description": description[:5000],
        "career_code": soc_code[:100] if soc_code else None,
        "alternative_titles": [],
        "source": ONET_SOURCE_NAME,
        "source_version": ONET_API_VERSION,
        "external_id": soc_code or None,
        "geography": ONET_GEOGRAPHY,
        "license": ONET_LICENSE,
        "is_active": True,
    }


class DataSourceManager:
    """Coordinates normalized, idempotent imports from ESCO and O*NET."""

    def __init__(
        self,
        database: Database,
        *,
        esco_client: ESCOClient | None = None,
        onet_client: ONetClient | None = None,
    ) -> None:
        self.database = database
        self.skills_col = get_collection(database, CollectionName.SKILLS)
        self.careers_col = get_collection(database, CollectionName.CAREERS)
        self.career_skills_col = get_collection(database, CollectionName.CAREER_SKILLS)
        self.audit = AuditService(database)
        self.esco_client = esco_client or ESCOClient()
        self.onet_client = onet_client or ONetClient()

    def _upsert_skill(self, doc: dict[str, Any]) -> tuple[Any, bool]:
        now = utc_now()
        existing = self.skills_col.find_one({"normalized_name": doc["normalized_name"]})
        if existing is not None:
            return existing["_id"], False
        payload = {k: v for k, v in doc.items() if v is not None}
        payload["created_at"] = now
        payload["updated_at"] = now
        res = self.skills_col.insert_one(payload)
        return res.inserted_id, True

    def _upsert_career(self, doc: dict[str, Any]) -> tuple[Any, bool]:
        now = utc_now()
        existing = self.careers_col.find_one({"normalized_title": doc["normalized_title"]})
        if existing is not None:
            updates = {
                "career_code": doc.get("career_code") or existing.get("career_code"),
                "updated_at": now,
            }
            if doc.get("external_id"):
                updates["external_id"] = doc["external_id"]
            self.careers_col.update_one({"_id": existing["_id"]}, {"$set": updates})
            return existing["_id"], False
        payload = {k: v for k, v in doc.items() if v is not None}
        payload["created_at"] = now
        payload["updated_at"] = now
        res = self.careers_col.insert_one(payload)
        return res.inserted_id, True

    def _link_career_skill(
        self,
        *,
        career_id: Any,
        skill_id: Any,
        importance: SkillRequirementType,
    ) -> bool:
        existing = self.career_skills_col.find_one(
            {"career_id": career_id, "skill_id": skill_id}
        )
        if existing is not None:
            return False
        now = utc_now()
        weight = 3.0 if importance == SkillRequirementType.MANDATORY else 1.5
        self.career_skills_col.insert_one(
            {
                "career_id": career_id,
                "skill_id": skill_id,
                "importance": importance.value,
                "minimum_proficiency": SkillProficiency.INTERMEDIATE.value,
                "weight": weight,
                "created_at": now,
                "updated_at": now,
            }
        )
        return True

    def import_esco_skills(self, *, query: str, max_items: int = 25) -> dict[str, Any]:
        """Search and idempotently import skills from ESCO."""
        raw_items = self.esco_client.iter_search(
            text=query,
            entity_type="skill",
            max_items=max_items,
        )
        created = 0
        skipped = 0
        for raw in raw_items:
            normalized = normalize_esco_skill(raw, version=self.esco_client.version)
            if normalized is None:
                skipped += 1
                continue
            _, is_new = self._upsert_skill(normalized)
            if is_new:
                created += 1
            else:
                skipped += 1

        summary = {
            "source": ESCO_SOURCE_NAME,
            "version": self.esco_client.version,
            "entity_type": "skill",
            "query": query,
            "fetched": len(raw_items),
            "created": created,
            "skipped_or_existing": skipped,
            "license": ESCO_LICENSE,
        }
        self.audit.record(
            AuditAction.DATA_IMPORTED,
            resource_type="skill",
            details=summary,
        )
        return summary

    def import_esco_occupations(
        self,
        *,
        query: str,
        max_items: int = 10,
        fetch_details: bool = False,
    ) -> dict[str, Any]:
        """Search and idempotently import ESCO occupations (and optional skill links)."""
        raw_items = self.esco_client.iter_search(
            text=query,
            entity_type="occupation",
            max_items=max_items,
        )
        careers_created = 0
        careers_existing = 0
        skills_created = 0
        links_created = 0

        for raw in raw_items:
            normalized = normalize_esco_occupation(raw, version=self.esco_client.version)
            if normalized is None:
                continue
            career_id, is_new = self._upsert_career(normalized)
            if is_new:
                careers_created += 1
            else:
                careers_existing += 1

            uri = raw.get("uri")
            if fetch_details and isinstance(uri, str) and uri:
                detail = self.esco_client.get_occupation_details(uri)
                links = detail.get("_links", {}) if isinstance(detail, dict) else {}
                for link_key, importance in (
                    ("hasEssentialSkill", SkillRequirementType.MANDATORY),
                    ("hasOptionalSkill", SkillRequirementType.OPTIONAL),
                ):
                    skill_refs = links.get(link_key, [])
                    if not isinstance(skill_refs, list):
                        continue
                    for ref in skill_refs:
                        if not isinstance(ref, dict):
                            continue
                        norm_skill = normalize_esco_skill(ref, version=self.esco_client.version)
                        if norm_skill is None:
                            continue
                        skill_id, s_new = self._upsert_skill(norm_skill)
                        if s_new:
                            skills_created += 1
                        if self._link_career_skill(
                            career_id=career_id,
                            skill_id=skill_id,
                            importance=importance,
                        ):
                            links_created += 1

        summary = {
            "source": ESCO_SOURCE_NAME,
            "version": self.esco_client.version,
            "entity_type": "occupation",
            "query": query,
            "fetched": len(raw_items),
            "careers_created": careers_created,
            "careers_existing": careers_existing,
            "skills_created": skills_created,
            "links_created": links_created,
            "license": ESCO_LICENSE,
        }
        self.audit.record(
            AuditAction.DATA_IMPORTED,
            resource_type="career",
            details=summary,
        )
        return summary

    def import_onet_occupations(
        self,
        *,
        keyword: str,
        max_items: int = 10,
        fetch_details: bool = False,
    ) -> dict[str, Any]:
        """Search and idempotently import occupations from O*NET API v2.0."""
        raw_items = self.onet_client.search_occupations(
            keyword=keyword,
            max_items=max_items,
        )
        careers_created = 0
        careers_existing = 0
        skills_created = 0
        links_created = 0

        for raw in raw_items:
            normalized = normalize_onet_occupation(raw)
            if normalized is None:
                continue
            career_id, is_new = self._upsert_career(normalized)
            if is_new:
                careers_created += 1
            else:
                careers_existing += 1

            soc_code = normalized.get("career_code")
            if fetch_details and isinstance(soc_code, str) and soc_code:
                detail = self.onet_client.get_occupation_details(soc_code)
                skills_block = detail.get("skills", {}) if isinstance(detail, dict) else {}
                skill_elements = (
                    skills_block.get("element", [])
                    if isinstance(skills_block, dict)
                    else []
                )
                for element in skill_elements:
                    if not isinstance(element, dict):
                        continue
                    el_name = normalize_whitespace(str(element.get("name") or ""))
                    el_key = normalize_key(el_name)
                    if not el_key:
                        continue
                    skill_doc = {
                        "name": el_name[:150],
                        "normalized_name": el_key[:150],
                        "category": SkillClassifier().classify(el_name).category.value,
                        "aliases": [],
                        "source": f"{ONET_SOURCE_NAME}:{ONET_API_VERSION}",
                        "external_id": str(element.get("id") or ""),
                        "geography": ONET_GEOGRAPHY,
                        "license": ONET_LICENSE,
                        "is_active": True,
                    }
                    skill_id, s_new = self._upsert_skill(skill_doc)
                    if s_new:
                        skills_created += 1
                    if self._link_career_skill(
                        career_id=career_id,
                        skill_id=skill_id,
                        importance=SkillRequirementType.PREFERRED,
                    ):
                        links_created += 1

        summary = {
            "source": ONET_SOURCE_NAME,
            "version": ONET_API_VERSION,
            "entity_type": "occupation",
            "keyword": keyword,
            "fetched": len(raw_items),
            "careers_created": careers_created,
            "careers_existing": careers_existing,
            "skills_created": skills_created,
            "links_created": links_created,
            "license": ONET_LICENSE,
        }
        self.audit.record(
            AuditAction.DATA_IMPORTED,
            resource_type="career",
            details=summary,
        )
        return summary
