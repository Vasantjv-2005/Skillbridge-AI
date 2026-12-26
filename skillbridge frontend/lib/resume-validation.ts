export const MAX_RESUME_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const RESUME_MIME_TYPES: Record<string, readonly string[]> = {
  ".pdf": ["application/pdf", "application/octet-stream"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
  ],
};

export function validateResumeFile(
  file: Pick<File, "name" | "size" | "type">
): string | null {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const supportedMimeTypes = RESUME_MIME_TYPES[extension];

  if (!supportedMimeTypes) {
    return "Choose a PDF or DOCX resume.";
  }

  if (file.size === 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_RESUME_FILE_SIZE_BYTES) {
    return "The file must be 10 MB or smaller.";
  }

  if (file.type && !supportedMimeTypes.includes(file.type.toLowerCase())) {
    return "The file's content type does not match its PDF or DOCX extension.";
  }

  return null;
}
