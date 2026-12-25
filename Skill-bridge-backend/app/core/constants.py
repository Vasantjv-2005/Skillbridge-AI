
"""
SkillBridge AI - Application Constants

Centralized constants shared across API, services, repositories,
AI pipelines, and background workers.

Keep environment-specific configuration in app.core.config.
Keep reusable, application-wide fixed values here.
"""

from enum import StrEnum
from typing import Final

# ============================================================================
# API
# ============================================================================

API_V1_PREFIX: Final[str] = "/api/v1"

DEFAULT_PAGE: Final[int] = 1
DEFAULT_PAGE_SIZE: Final[int] = 20
MAX_PAGE_SIZE: Final[int] = 100

REQUEST_ID_HEADER: Final[str] = "X-Request-ID"


# ============================================================================
# Authentication and authorization
# ============================================================================

AUTHORIZATION_HEADER: Final[str] = "Authorization"
BEARER_TOKEN_PREFIX: Final[str] = "Bearer"

JWT_TOKEN_TYPE_ACCESS: Final[str] = "access"
JWT_TOKEN_TYPE_REFRESH: Final[str] = "refresh"

JWT_SUBJECT_CLAIM: Final[str] = "sub"
JWT_TOKEN_TYPE_CLAIM: Final[str] = "type"
JWT_ISSUED_AT_CLAIM: Final[str] = "iat"
JWT_EXPIRES_AT_CLAIM: Final[str] = "exp"
JWT_JWT_ID_CLAIM: Final[str] = "jti"

PASSWORD_HASH_SCHEME: Final[str] = "bcrypt"


class UserRole(StrEnum):
    """Supported application roles."""

    USER = "user"
    ADMIN = "admin"


class UserStatus(StrEnum):
    """User account lifecycle states."""

    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    PENDING_VERIFICATION = "pending_verification"


# ============================================================================
# Resume processing
# ============================================================================

SUPPORTED_RESUME_EXTENSIONS: Final[frozenset[str]] = frozenset(
    {".pdf", ".docx"}
)

SUPPORTED_RESUME_MIME_TYPES: Final[frozenset[str]] = frozenset(
    {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument."
        "wordprocessingml.document",
    }
)

RESUME_MAX_PAGES: Final[int] = 50

RESUME_PROCESSING_PENDING: Final[str] = "pending"
RESUME_PROCESSING_IN_PROGRESS: Final[str] = "in_progress"
RESUME_PROCESSING_COMPLETED: Final[str] = "completed"
RESUME_PROCESSING_FAILED: Final[str] = "failed"


# ============================================================================
# Skill intelligence
# ============================================================================

class SkillCategory(StrEnum):
    """Broad skill classification categories."""

    TECHNICAL = "technical"
    SOFT = "soft"
    DOMAIN = "domain"
    TOOL = "tool"
    LANGUAGE = "language"
    OTHER = "other"


class SkillProficiency(StrEnum):
    """Normalized skill proficiency levels."""

    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"


class SkillRelationshipType(StrEnum):
    """Canonical directed or symmetric skill relationship types."""

    EQUIVALENT = "equivalent"
    RELATED = "related"
    PREREQUISITE = "prerequisite"
    COMPLEMENTARY = "complementary"
    TRANSFERABLE = "transferable"


class SkillSource(StrEnum):
    """Origin of a recorded user skill."""

    RESUME = "resume"
    MANUAL = "manual"
    ASSESSMENT = "assessment"
    IMPORT = "import"


SKILL_PROFICIENCY_LEVELS: Final[dict[str, int]] = {
    SkillProficiency.BEGINNER: 1,
    SkillProficiency.INTERMEDIATE: 2,
    SkillProficiency.ADVANCED: 3,
    SkillProficiency.EXPERT: 4,
}

SKILL_SIMILARITY_THRESHOLD: Final[float] = 0.70
SKILL_MATCH_THRESHOLD: Final[float] = 0.60


# ============================================================================
# Career intelligence
# ============================================================================

class CareerDemandLevel(StrEnum):
    """Normalized industry demand categories."""

    VERY_LOW = "very_low"
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    VERY_HIGH = "very_high"


class CareerTransitionStatus(StrEnum):
    """Career transition lifecycle states."""

    DRAFT = "draft"
    ANALYZED = "analyzed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


CAREER_RECOMMENDATION_LIMIT: Final[int] = 10
CAREER_GRAPH_MAX_DEPTH: Final[int] = 6
CAREER_GRAPH_MAX_PATHS: Final[int] = 20


# ============================================================================
# Skill-gap analysis
# ============================================================================

class SkillRequirementType(StrEnum):
    """Importance of a skill in a career profile."""

    MANDATORY = "mandatory"
    PREFERRED = "preferred"
    OPTIONAL = "optional"


class SkillGapPriority(StrEnum):
    """Priority assigned to identified skill gaps."""

    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


# ============================================================================
# Learning and roadmaps
# ============================================================================

class LearningResourceType(StrEnum):
    """Supported learning resource categories."""

    COURSE = "course"
    VIDEO = "video"
    DOCUMENTATION = "documentation"
    BOOK = "book"
    ARTICLE = "article"
    TUTORIAL = "tutorial"
    PROJECT = "project"
    OTHER = "other"


class LearningProgressStatus(StrEnum):
    """Learning activity lifecycle states."""

    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    PAUSED = "paused"


# ============================================================================
# Audit and background processing
# ============================================================================

class AuditAction(StrEnum):
    """Common auditable application actions."""

    USER_REGISTERED = "user_registered"
    USER_LOGIN = "user_login"
    USER_LOGOUT = "user_logout"
    USER_UPDATED = "user_updated"
    USER_PROFILE_UPDATED = "user_profile_updated"
    TOKEN_REFRESHED = "token_refreshed"
    PASSWORD_CHANGED = "password_changed"
    RESUME_UPLOADED = "resume_uploaded"
    RESUME_PROCESSED = "resume_processed"
    RESUME_FAILED = "resume_failed"
    SKILL_CREATED = "skill_created"
    SKILL_UPDATED = "skill_updated"
    USER_SKILL_UPDATED = "user_skill_updated"
    SKILL_ANALYZED = "skill_analyzed"
    CAREER_CREATED = "career_created"
    CAREER_UPDATED = "career_updated"
    CAREER_RECOMMENDED = "career_recommended"
    SKILL_GAP_ANALYZED = "skill_gap_analyzed"
    CAREER_TRANSITION_CREATED = "career_transition_created"
    CAREER_TRANSITION_UPDATED = "career_transition_updated"
    LEARNING_RESOURCE_CREATED = "learning_resource_created"
    LEARNING_ROADMAP_CREATED = "learning_roadmap_created"
    LEARNING_PROGRESS_UPDATED = "learning_progress_updated"
    DATA_IMPORTED = "data_imported"
    ADMIN_ACTION = "admin_action"


class JobStatus(StrEnum):
    """Background job lifecycle states."""

    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    RETRYING = "retrying"


# ============================================================================
# Database
# ============================================================================

COLLECTION_USERS: Final[str] = "users"
COLLECTION_USER_PROFILES: Final[str] = "user_profiles"
COLLECTION_SKILLS: Final[str] = "skills"
COLLECTION_USER_SKILLS: Final[str] = "user_skills"
COLLECTION_CAREERS: Final[str] = "careers"
COLLECTION_CAREER_SKILLS: Final[str] = "career_skills"
COLLECTION_SKILL_RELATIONSHIPS: Final[str] = "skill_relationships"
COLLECTION_CAREER_RECOMMENDATIONS: Final[str] = "career_recommendations"
COLLECTION_SKILL_GAP_ANALYSES: Final[str] = "skill_gap_analyses"
COLLECTION_LEARNING_RESOURCES: Final[str] = "learning_resources"
COLLECTION_LEARNING_ROADMAPS: Final[str] = "learning_roadmaps"
COLLECTION_CAREER_TRANSITIONS: Final[str] = "career_transitions"
COLLECTION_AUDIT_LOGS: Final[str] = "audit_logs"

DATABASE_COLLECTIONS: Final[tuple[str, ...]] = (
    COLLECTION_USERS,
    COLLECTION_USER_PROFILES,
    COLLECTION_SKILLS,
    COLLECTION_USER_SKILLS,
    COLLECTION_CAREERS,
    COLLECTION_CAREER_SKILLS,
    COLLECTION_SKILL_RELATIONSHIPS,
    COLLECTION_CAREER_RECOMMENDATIONS,
    COLLECTION_SKILL_GAP_ANALYSES,
    COLLECTION_LEARNING_RESOURCES,
    COLLECTION_LEARNING_ROADMAPS,
    COLLECTION_CAREER_TRANSITIONS,
    COLLECTION_AUDIT_LOGS,
)


# ============================================================================
# File storage
# ============================================================================

TEMP_UPLOAD_DIRECTORY: Final[str] = "storage/temp"
PROCESSED_RESUME_DIRECTORY: Final[str] = "storage/resumes"


# ============================================================================
# External data sources
# ============================================================================

ESCO_SOURCE_NAME: Final[str] = "ESCO"
ONET_SOURCE_NAME: Final[str] = "O*NET"


# ============================================================================
# Error codes
# ============================================================================

class ErrorCode(StrEnum):
    """Stable machine-readable application error codes."""

    VALIDATION_ERROR = "VALIDATION_ERROR"
    AUTHENTICATION_REQUIRED = "AUTHENTICATION_REQUIRED"
    INVALID_CREDENTIALS = "INVALID_CREDENTIALS"
    TOKEN_EXPIRED = "TOKEN_EXPIRED"
    TOKEN_INVALID = "TOKEN_INVALID"
    PERMISSION_DENIED = "PERMISSION_DENIED"
    RESOURCE_NOT_FOUND = "RESOURCE_NOT_FOUND"
    RESOURCE_ALREADY_EXISTS = "RESOURCE_ALREADY_EXISTS"
    FILE_TOO_LARGE = "FILE_TOO_LARGE"
    UNSUPPORTED_FILE_TYPE = "UNSUPPORTED_FILE_TYPE"
    RESUME_PROCESSING_FAILED = "RESUME_PROCESSING_FAILED"
    DATABASE_ERROR = "DATABASE_ERROR"
    INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR"
