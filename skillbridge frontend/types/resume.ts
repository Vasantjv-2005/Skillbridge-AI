import type { EntityId, ISODateString } from "./common";
import type { ExtractedSkill } from "./skill";

export type ResumeParseStatus =
  | "uploaded"
  | "processing"
  | "parsed"
  | "failed";

export interface ResumeExperienceItem {
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  summary?: string;
  highlights: string[];
}

export interface ResumeEducationItem {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  graduationYear?: string;
}

export interface ParsedResumeContent {
  summary?: string;
  experience: ResumeExperienceItem[];
  education: ResumeEducationItem[];
  certifications: string[];
  extractedSkills: ExtractedSkill[];
}

export interface Resume {
  id: EntityId;
  userId: EntityId;
  fileName: string;
  fileType: "pdf" | "docx" | "txt";
  fileSizeBytes: number;
  storageUrl?: string;
  parseStatus: ResumeParseStatus;
  parseError?: string | null;
  parsedContent?: ParsedResumeContent | null;
  uploadedAt: ISODateString;
  updatedAt: ISODateString;
}
