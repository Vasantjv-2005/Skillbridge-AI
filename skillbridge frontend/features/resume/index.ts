/**
 * Feature module: Resume Parsing & Skill Extraction.
 * UI components, hooks, and module-specific schemas belong in this directory.
 */
export type {
  Resume,
  ResumeParseStatus,
  ParsedResumeContent,
  ResumeExperienceItem,
  ResumeEducationItem,
} from "@/types/resume";
export { resumeService } from "@/services/resume.service";
