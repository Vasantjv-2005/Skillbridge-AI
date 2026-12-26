/**
 * Feature module: Resume Parsing & Skill Extraction.
 * UI components, hooks, and module-specific schemas belong in this directory.
 */
export type {
  Resume,
  ResumeDetail,
  ResumeSummary,
  ResumeProcessingStatus,
  ResumeParseStatus,
  ResumeExperienceItem,
  ResumeEducationItem,
} from "@/types/resume";
export type { ExtractedSkill } from "@/types/skill";
export { resumeService } from "@/services/resume.service";
