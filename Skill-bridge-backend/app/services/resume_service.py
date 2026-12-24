"""
SkillBridge AI - Resume Processing Service

Executes the first-stage resume pipeline:
1. Validate upload (extension, MIME, size, magic bytes, zip-bomb checks).
2. Sanitize filename and compute SHA-256 digest (never executes or writes raw binary).
3. Record initial pending processing metadata in `user_profiles.resumes`.
4. Extract text, preprocess sections, extract skills/education/experience.
5. Normalize and persist extracted skills into `user_skills` without duplicates.
6. Update processing status, metrics, warnings, or failure messages.
"""

from __future__ import annotations

import logging
import uuid
from typing import Any

from bson import ObjectId
from pymongo.database import Database

from app.core.config import settings
from app.core.constants import (
    RESUME_PROCESSING_COMPLETED,
    RESUME_PROCESSING_FAILED,
    RESUME_PROCESSING_IN_PROGRESS,
    AuditAction,
    SkillProficiency,
    SkillSource,
)
from app.core.exceptions import ResourceNotFoundException, ResumeProcessingException
from app.repositories.resume_repository import ResumeRepository
from app.repositories.skill_repository import SkillRepository
from app.services.audit_service import AuditService
from app.services.skill_extraction_service import SkillExtractionService
from app.services.skill_service import SkillService
from app.utils.datetime_utils import utc_now
from app.utils.file_utils import compute_sha256, validate_resume_upload

logger = logging.getLogger(__name__)


def _to_summary(record: dict[str, Any]) -> dict[str, Any]:
    return {
        "resume_id": record["resume_id"],
        "filename": record["filename"],
        "extension": record["extension"],
        "content_type": record.get("content_type"),
        "file_size_bytes": int(record.get("file_size_bytes", 0)),
        "sha256": record["sha256"],
        "status": record["status"],
        "page_count": record.get("page_count"),
        "character_count": int(record.get("character_count", 0)),
        "extracted_skill_count": int(record.get("extracted_skill_count", 0)),
        "persisted_skill_count": int(record.get("persisted_skill_count", 0)),
        "education_count": int(record.get("education_count", 0)),
        "experience_count": int(record.get("experience_count", 0)),
        "error_message": record.get("error_message"),
        "uploaded_at": record.get("uploaded_at"),
        "processed_at": record.get("processed_at"),
    }


class ResumeService:
    """First-stage resume upload, parsing, extraction, and persistence service."""

    def __init__(self, database: Database) -> None:
        self.database = database
        self.resumes = ResumeRepository(database)
        self.skill_repo = SkillRepository(database)
        self.skill_service = SkillService(database)
        self.audit = AuditService(database)

    def process_upload(
        self,
        *,
        user_id: str | ObjectId,
        filename: str | None,
        content_type: str | None,
        content: bytes,
        ip_address: str | None = None,
    ) -> dict[str, Any]:
        """Validate, parse, extract skills from, and record an uploaded resume."""
        safe_name, extension = validate_resume_upload(
            filename=filename,
            content_type=content_type,
            content=content,
            max_size_bytes=settings.MAX_UPLOAD_SIZE_BYTES,
            allowed_extensions=settings.ALLOWED_RESUME_EXTENSIONS,
        )

        resume_id = uuid.uuid4().hex
        digest = compute_sha256(content)
        uploaded_at = utc_now()

        initial_record: dict[str, Any] = {
            "resume_id": resume_id,
            "filename": safe_name,
            "extension": extension,
            "content_type": content_type.split(";")[0].strip().lower()
            if content_type
            else None,
            "file_size_bytes": len(content),
            "sha256": digest,
            "status": RESUME_PROCESSING_IN_PROGRESS,
            "page_count": None,
            "character_count": 0,
            "extracted_skill_count": 0,
            "persisted_skill_count": 0,
            "education_count": 0,
            "experience_count": 0,
            "extracted_skills": [],
            "education": [],
            "experience": [],
            "warnings": [],
            "error_message": None,
            "uploaded_at": uploaded_at,
            "processed_at": None,
        }
        self.resumes.add_resume_record(user_id, initial_record)

        self.audit.record(
            AuditAction.RESUME_UPLOADED,
            resource_type="resume",
            actor_id=user_id,
            resource_id=resume_id,
            details={
                "extension": extension,
                "file_size_bytes": len(content),
                "sha256": digest,
            },
            ip_address=ip_address,
        )

        try:
            extraction_service = SkillExtractionService(self.database)
            bundle = extraction_service.extract_from_bytes(
                content=content,
                extension=extension,
            )

            persisted_skills: list[dict[str, Any]] = []
            persisted_count = 0

            for extracted in bundle.extracted_skills:
                skill_doc = self.skill_service.resolve_or_create_skill_by_name(
                    extracted.canonical_name,
                    source=SkillSource.RESUME.value,
                )
                skill_id_obj = skill_doc["_id"]
                existing_user_skill = self.skill_repo.find_user_skill(
                    user_id,
                    skill_id_obj,
                )

                # Do not downgrade manually curated or assessed proficiency.
                if existing_user_skill is None:
                    self.skill_repo.upsert_user_skill(
                        user_id=user_id,
                        skill_id=skill_id_obj,
                        proficiency=SkillProficiency.INTERMEDIATE.value,
                        years_of_experience=0.0,
                        source=SkillSource.RESUME.value,
                        confidence=extracted.confidence,
                        is_verified=False,
                    )
                    persisted_count += 1
                    was_persisted = True
                else:
                    was_persisted = False

                persisted_skills.append(
                    {
                        "raw_text": extracted.raw_text,
                        "normalized_name": extracted.normalized_name,
                        "canonical_name": extracted.canonical_name,
                        "skill_id": str(skill_id_obj),
                        "category": extracted.category.value,
                        "confidence": extracted.confidence,
                        "matched_method": extracted.matched_method,
                        "persisted": was_persisted,
                    }
                )

            completed_at = utc_now()
            updates = {
                "status": RESUME_PROCESSING_COMPLETED,
                "page_count": bundle.page_count,
                "character_count": bundle.character_count,
                "extracted_skill_count": len(persisted_skills),
                "persisted_skill_count": persisted_count,
                "education_count": len(bundle.education),
                "experience_count": len(bundle.experience),
                "extracted_skills": persisted_skills,
                "education": bundle.education,
                "experience": bundle.experience,
                "warnings": bundle.warnings,
                "error_message": None,
                "processed_at": completed_at,
            }
            updated = self.resumes.update_resume_record(user_id, resume_id, updates)

            self.audit.record(
                AuditAction.RESUME_PROCESSED,
                resource_type="resume",
                actor_id=user_id,
                resource_id=resume_id,
                details={
                    "extracted_skill_count": len(persisted_skills),
                    "persisted_skill_count": persisted_count,
                },
                ip_address=ip_address,
            )
            return updated or {**initial_record, **updates}

        except ResumeProcessingException as exc:
            self.resumes.update_resume_record(
                user_id,
                resume_id,
                {
                    "status": RESUME_PROCESSING_FAILED,
                    "error_message": exc.message,
                    "processed_at": utc_now(),
                },
            )
            self.audit.record(
                AuditAction.RESUME_FAILED,
                resource_type="resume",
                actor_id=user_id,
                resource_id=resume_id,
                details={"reason": exc.message},
                ip_address=ip_address,
            )
            raise

        except Exception as exc:
            logger.exception("Unexpected error while processing resume_id=%s", resume_id)
            self.resumes.update_resume_record(
                user_id,
                resume_id,
                {
                    "status": RESUME_PROCESSING_FAILED,
                    "error_message": "Unexpected error during resume processing.",
                    "processed_at": utc_now(),
                },
            )
            self.audit.record(
                AuditAction.RESUME_FAILED,
                resource_type="resume",
                actor_id=user_id,
                resource_id=resume_id,
                details={"reason": "unexpected_error"},
                ip_address=ip_address,
            )
            raise ResumeProcessingException(
                "The resume could not be processed."
            ) from exc

    def list_user_resumes(self, user_id: str | ObjectId) -> list[dict[str, Any]]:
        records = self.resumes.list_by_user(user_id)
        return [_to_summary(item) for item in records]

    def get_user_resume(
        self,
        user_id: str | ObjectId,
        resume_id: str,
    ) -> dict[str, Any]:
        record = self.resumes.find_by_resume_id(user_id, resume_id)
        if record is None:
            raise ResourceNotFoundException("Resume")
        return record

    def delete_user_resume(
        self,
        user_id: str | ObjectId,
        resume_id: str,
    ) -> None:
        if not self.resumes.delete_resume_record(user_id, resume_id):
            raise ResourceNotFoundException("Resume")
