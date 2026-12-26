"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  FileCheck2,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";

import { DevelopmentApiNotice } from "@/components/shared/development-api-notice";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { resumeService } from "@/services/resume.service";
import type {
  Resume,
  ResumeProcessingStatus,
  ResumeSummary,
} from "@/types/resume";
import { normalizeApiError } from "@/lib/api-error";
import {
  MAX_RESUME_FILE_SIZE_BYTES,
  validateResumeFile,
} from "@/lib/resume-validation";

const RESUME_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const STATUS_PRESENTATION: Record<
  ResumeProcessingStatus,
  { label: string; variant: "outline" | "info" | "success" | "destructive" }
> = {
  pending: { label: "Pending", variant: "outline" },
  in_progress: { label: "Processing", variant: "info" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
};

function sortResumes(resumes: ResumeSummary[]) {
  return [...resumes].sort((left, right) => {
    const leftDate = left.uploaded_at ? Date.parse(left.uploaded_at) : 0;
    const rightDate = right.uploaded_at ? Date.parse(right.uploaded_at) : 0;
    return rightDate - leftDate;
  });
}

function formatDate(date: string | null) {
  if (!date) return "Date unavailable";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatCategory(category: string) {
  return category.replaceAll("_", " ");
}

async function fetchResumeList() {
  const response = await resumeService.list();
  return sortResumes(response.data);
}

export function ResumeManager() {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [resumes, setResumes] = React.useState<ResumeSummary[]>([]);
  const [listStatus, setListStatus] = React.useState<
    "loading" | "ready" | "error"
  >("loading");
  const [listError, setListError] = React.useState<string | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = React.useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [isUploading, setIsUploading] = React.useState(false);
  const [details, setDetails] = React.useState<Record<string, Resume>>({});
  const [expandedResumeId, setExpandedResumeId] = React.useState<string | null>(
    null
  );
  const [detailsLoadingId, setDetailsLoadingId] = React.useState<string | null>(
    null
  );
  const [detailsError, setDetailsError] = React.useState<{
    resumeId: string;
    message: string;
  } | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const loadResumes = async () => {
    try {
      setResumes(await fetchResumeList());
      setListStatus("ready");
    } catch (error) {
      setListError(normalizeApiError(error).message);
      setListStatus("error");
    }
  };

  React.useEffect(() => {
    let cancelled = false;
    void fetchResumeList()
      .then((data) => {
        if (cancelled) return;
        setResumes(data);
        setListStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setListError(normalizeApiError(error).message);
        setListStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectFile = (file: File | undefined) => {
    setUploadError(null);
    setUploadMessage(null);
    setValidationError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const error = validateResumeFile(file);
    setValidationError(error);
    setSelectedFile(error ? null : file);
  };

  const handleFileDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files.length > 1) {
      setSelectedFile(null);
      setValidationError("Upload one resume at a time.");
      return;
    }
    selectFile(event.dataTransfer.files[0]);
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError(null);
    setUploadMessage(null);

    if (!selectedFile) {
      setValidationError("Choose a PDF or DOCX resume before uploading.");
      return;
    }

    const error = validateResumeFile(selectedFile);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const response = await resumeService.upload(selectedFile, setUploadProgress);
      const resume = response.data;
      setResumes((current) =>
        sortResumes([
          resume,
          ...current.filter((item) => item.resume_id !== resume.resume_id),
        ])
      );
      setDetails((current) => ({
        ...current,
        [resume.resume_id]: resume,
      }));
      setExpandedResumeId(resume.resume_id);
      setUploadMessage(
        resume.status === "completed"
          ? "Your resume was uploaded and processing completed."
          : `Your resume was uploaded. Current status: ${STATUS_PRESENTATION[resume.status].label}.`
      );
      setSelectedFile(null);
      setUploadProgress(100);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      setUploadError(normalizeApiError(error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const loadDetails = async (resumeId: string) => {
    if (expandedResumeId === resumeId) {
      setExpandedResumeId(null);
      return;
    }
    if (details[resumeId]) {
      setExpandedResumeId(resumeId);
      setDetailsError(null);
      return;
    }

    setDetailsLoadingId(resumeId);
    setDetailsError(null);
    try {
      const response = await resumeService.getById(resumeId);
      setDetails((current) => ({
        ...current,
        [resumeId]: response.data,
      }));
      setResumes((current) =>
        sortResumes(
          current.map((item) =>
            item.resume_id === resumeId ? response.data : item
          )
        )
      );
      setExpandedResumeId(resumeId);
    } catch (error) {
      setDetailsError({
        resumeId,
        message: normalizeApiError(error).message,
      });
    } finally {
      setDetailsLoadingId(null);
    }
  };

  const refreshStatus = async (resumeId: string) => {
    setActionError(null);
    setDetailsLoadingId(resumeId);
    try {
      const response = await resumeService.getById(resumeId);
      setResumes((current) =>
        sortResumes(
          current.map((item) =>
            item.resume_id === resumeId ? response.data : item
          )
        )
      );
      setDetails((current) => ({
        ...current,
        [resumeId]: response.data,
      }));
    } catch (error) {
      setActionError(normalizeApiError(error).message);
    } finally {
      setDetailsLoadingId(null);
    }
  };

  const deleteResume = async (resumeId: string) => {
    setDeletingId(resumeId);
    setActionError(null);
    try {
      await resumeService.remove(resumeId);
      setResumes((current) =>
        current.filter((item) => item.resume_id !== resumeId)
      );
      setDetails((current) => {
        const next = { ...current };
        delete next[resumeId];
        return next;
      });
      if (expandedResumeId === resumeId) setExpandedResumeId(null);
      setConfirmDeleteId(null);
    } catch (error) {
      setActionError(normalizeApiError(error).message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Workspace
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
            Resume Management
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Upload a resume to securely extract skills, experience, and
            education for your profile.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/skills">
            View my skills
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <DevelopmentApiNotice />

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-soft p-2 text-primary">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <CardTitle>Upload a resume</CardTitle>
              <CardDescription>
                PDF or DOCX, up to{" "}
                {(MAX_RESUME_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0)} MB.
                Your document is processed by the SkillBridge API.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleUpload} className="space-y-4">
            <div
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                const target = event.relatedTarget;
                if (
                  !(target instanceof Node) ||
                  !event.currentTarget.contains(target)
                ) {
                  setIsDragging(false);
                }
              }}
              onDrop={handleFileDrop}
              className={`rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors sm:px-8 ${
                isDragging
                  ? "border-primary bg-blue-soft/70"
                  : "border-border bg-surface-main"
              }`}
            >
              <Input
                ref={fileInputRef}
                type="file"
                accept={RESUME_ACCEPT}
                className="sr-only"
                aria-label="Choose a PDF or DOCX resume"
                onChange={(event) => {
                  selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-[var(--shadow-xs)]">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-semibold text-text-primary">
                Drop a resume here, or browse your files
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Only PDF and DOCX files are accepted. Maximum size 10 MB.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                Browse files
              </Button>
              {selectedFile ? (
                <div className="mx-auto mt-4 flex max-w-lg items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2 text-left">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => selectFile(undefined)}
                    disabled={isUploading}
                  >
                    Remove
                  </Button>
                </div>
              ) : null}
            </div>

            {validationError ? (
              <p role="alert" className="text-sm text-status-error">
                {validationError}
              </p>
            ) : null}
            {uploadError ? (
              <p
                role="alert"
                className="rounded-md border border-status-error-border bg-status-error-soft px-3 py-2 text-sm text-status-error"
              >
                {uploadError}
              </p>
            ) : null}
            {uploadMessage ? (
              <p
                role="status"
                className="rounded-md border border-status-success-border bg-status-success-soft px-3 py-2 text-sm text-status-success"
              >
                {uploadMessage}
              </p>
            ) : null}

            {isUploading ? (
              <div className="space-y-2" role="status" aria-live="polite">
                <div className="flex justify-between gap-3 text-xs text-text-secondary">
                  <span>
                    {uploadProgress >= 100
                      ? "Upload sent; waiting for processing results…"
                      : "Uploading resume…"}
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress
                  value={uploadProgress}
                  aria-label="Resume upload progress"
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-text-muted">
                The API validates file contents and extracts information after
                upload.
              </p>
              <Button
                type="submit"
                loading={isUploading}
                loadingText="Uploading resume…"
                disabled={!selectedFile || isUploading}
              >
                <Upload aria-hidden="true" />
                Upload resume
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section aria-labelledby="resume-library-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="resume-library-heading"
              className="text-lg font-semibold text-navy-primary"
            >
              Resume library
            </h2>
            <p className="text-sm text-text-secondary">
              Processing records and extracted information returned by the API.
            </p>
          </div>
          {listStatus === "ready" ? (
            <p className="text-xs text-text-muted">
              {resumes.length} resume{resumes.length === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>

        {actionError ? (
          <p
            role="alert"
            className="rounded-md border border-status-error-border bg-status-error-soft px-3 py-2 text-sm text-status-error"
          >
            {actionError}
          </p>
        ) : null}

        {listStatus === "loading" ? <LoadingState rows={2} /> : null}
        {listStatus === "error" ? (
          <ErrorState
            title="Resume library unavailable"
            description={listError ?? "Resume records could not be loaded."}
            onRetry={() => {
              setListError(null);
              setListStatus("loading");
              void loadResumes();
            }}
          />
        ) : null}
        {listStatus === "ready" && resumes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-12 text-center">
              <div className="rounded-full bg-blue-soft p-3 text-primary">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-navy-primary">
                No resumes uploaded yet
              </h3>
              <p className="mt-1 max-w-md text-sm text-text-secondary">
                Upload a PDF or DOCX resume above. Once the API processes it,
                the extraction status and available results will appear here.
              </p>
            </CardContent>
          </Card>
        ) : null}
        {listStatus === "ready" && resumes.length > 0 ? (
          <div className="space-y-3">
            {resumes.map((resume) => {
              const status = STATUS_PRESENTATION[resume.status];
              const isExpanded = expandedResumeId === resume.resume_id;
              const detail = details[resume.resume_id];
              const isPending =
                resume.status === "pending" || resume.status === "in_progress";

              return (
                <Card key={resume.resume_id}>
                  <CardContent className="space-y-4 p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="rounded-lg bg-blue-soft p-2 text-primary">
                          <FileCheck2
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h3 className="break-all font-semibold text-text-primary">
                            {resume.filename}
                          </h3>
                          <p className="text-xs text-text-secondary">
                            {resume.extension.replace(".", "").toUpperCase()}{" "}
                            <span aria-hidden="true">·</span>{" "}
                            {formatFileSize(resume.file_size_bytes)}{" "}
                            <span aria-hidden="true">·</span> Uploaded{" "}
                            {formatDate(resume.uploaded_at)}
                          </p>
                          <p className="text-xs text-text-muted">
                            {resume.extracted_skill_count} extracted skill
                            {resume.extracted_skill_count === 1 ? "" : "s"}{" "}
                            <span aria-hidden="true">·</span>{" "}
                            {resume.education_count} education item
                            {resume.education_count === 1 ? "" : "s"}{" "}
                            <span aria-hidden="true">·</span>{" "}
                            {resume.experience_count} experience item
                            {resume.experience_count === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                      <Badge variant={status.variant} dot>
                        {status.label}
                      </Badge>
                    </div>

                    {resume.error_message ? (
                      <p className="rounded-md bg-status-error-soft px-3 py-2 text-sm text-status-error">
                        {resume.error_message}
                      </p>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void loadDetails(resume.resume_id)}
                        loading={detailsLoadingId === resume.resume_id}
                        loadingText="Loading…"
                      >
                        {isExpanded ? "Hide extraction details" : "View extraction details"}
                      </Button>
                      {isPending ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => void refreshStatus(resume.resume_id)}
                          loading={detailsLoadingId === resume.resume_id}
                          aria-label={`Refresh processing status for ${resume.filename}`}
                        >
                          <RefreshCw aria-hidden="true" />
                          Refresh status
                        </Button>
                      ) : null}
                      {confirmDeleteId === resume.resume_id ? (
                        <span className="ml-auto flex items-center gap-2 text-xs text-text-secondary">
                          Delete this record?
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => void deleteResume(resume.resume_id)}
                            loading={deletingId === resume.resume_id}
                            loadingText="Deleting…"
                          >
                            Confirm
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={deletingId === resume.resume_id}
                          >
                            Cancel
                          </Button>
                        </span>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="ml-auto text-status-error hover:text-status-error"
                          onClick={() => setConfirmDeleteId(resume.resume_id)}
                          aria-label={`Delete ${resume.filename}`}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      )}
                    </div>

                    {detailsError?.resumeId === resume.resume_id ? (
                      <p role="alert" className="text-sm text-status-error">
                        {detailsError.message}
                      </p>
                    ) : null}
                    {isExpanded && detail ? (
                      <ResumeExtractionDetails resume={detail} />
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : null}

        <p className="flex items-start gap-2 text-xs text-text-muted">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          The backend exposes processing records and extracted details, but does
          not provide original-file preview, download, or primary-resume actions.
        </p>
      </section>
    </div>
  );
}

function ResumeExtractionDetails({ resume }: { resume: Resume }) {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-surface-main p-4">
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-navy-primary">
          Extracted skills ({resume.extracted_skills.length})
        </h4>
        {resume.extracted_skills.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {resume.extracted_skills.map((skill, index) => (
              <li
                key={`${skill.skill_id ?? skill.normalized_name}-${index}`}
                className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
              >
                <span className="font-medium text-text-primary">
                  {skill.canonical_name ?? skill.normalized_name}
                </span>
                <span className="ml-2 capitalize text-text-muted">
                  {formatCategory(skill.category)}
                </span>
                <span className="ml-2 text-text-muted">
                  {Math.round(skill.confidence * 100)}% confidence
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-text-secondary">
            No skills were returned in this resume processing result.
          </p>
        )}
      </div>

      {resume.education.length > 0 ? (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-navy-primary">Education</h4>
          <ul className="space-y-2">
            {resume.education.map((item, index) => (
              <li
                key={`${item.raw_line}-${index}`}
                className="text-sm text-text-secondary"
              >
                {[item.degree, item.field_of_study, item.institution, item.year]
                  .filter(Boolean)
                  .join(" · ") || item.raw_line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {resume.experience.length > 0 ? (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-navy-primary">Experience</h4>
          <ul className="space-y-2">
            {resume.experience.map((item, index) => (
              <li
                key={`${item.raw_line}-${index}`}
                className="text-sm text-text-secondary"
              >
                {[item.title, item.company, item.duration]
                  .filter(Boolean)
                  .join(" · ") || item.raw_line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {resume.warnings.length > 0 ? (
        <ul className="space-y-1 text-xs text-status-warning">
          {resume.warnings.map((warning, index) => (
            <li key={`${warning}-${index}`}>{warning}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
