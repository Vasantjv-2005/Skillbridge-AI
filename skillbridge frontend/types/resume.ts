import type { EntityId, ISODateString } from "./common";
import type { ExtractedSkill } from "./skill";

export type ResumeProcessingStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "failed";

export type ResumeParseStatus = ResumeProcessingStatus;

export interface ResumeExperienceItem {
  title: string | null;
  company: string | null;
  duration: string | null;
  raw_line: string;
}

export interface ResumeEducationItem {
  degree: string | null;
  field_of_study: string | null;
  institution: string | null;
  year: string | null;
  raw_line: string;
}

export interface ResumeSummary {
  resume_id: EntityId;
  filename: string;
  extension: string;
  content_type: string | null;
  file_size_bytes: number;
  sha256: string;
  status: ResumeProcessingStatus;
  page_count: number | null;
  character_count: number;
  extracted_skill_count: number;
  persisted_skill_count: number;
  education_count: number;
  experience_count: number;
  error_message: string | null;
  uploaded_at: ISODateString | null;
  processed_at: ISODateString | null;
}

export interface Resume extends ResumeSummary {
  extracted_skills: ExtractedSkill[];
  education: ResumeEducationItem[];
  experience: ResumeExperienceItem[];
  warnings: string[];
}

export type ResumeDetail = Resume;
