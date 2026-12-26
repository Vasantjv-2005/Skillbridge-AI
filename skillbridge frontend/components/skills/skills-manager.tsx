"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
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
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizeApiError } from "@/lib/api-error";
import { resumeService } from "@/services/resume.service";
import { skillsService } from "@/services/skills.service";
import type { ResumeSummary } from "@/types/resume";
import type { Skill, SkillCategory, SkillProficiency } from "@/types/skill";

const SKILL_CATEGORIES: SkillCategory[] = [
  "technical",
  "soft",
  "domain",
  "tool",
  "language",
  "other",
];

const PROFICIENCY_LEVELS: SkillProficiency[] = [
  "beginner",
  "intermediate",
  "advanced",
  "expert",
];

function isSkillProficiency(value: string): value is SkillProficiency {
  return PROFICIENCY_LEVELS.some((level) => level === value);
}

interface SkillDraft {
  proficiency: SkillProficiency;
  years: string;
}

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

function normalizedSkillName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function skillName(skill: Skill) {
  return skill.skill_name ?? skill.normalized_name ?? "Unnamed skill";
}

function sourceLabel(source: Skill["source"]) {
  switch (source) {
    case "resume":
      return "Resume extracted";
    case "manual":
      return "Manually added";
    case "assessment":
      return "Assessment";
    case "import":
      return "Imported";
  }
}

async function fetchAllUserSkills() {
  const firstPage = await skillsService.listMine({
    page: 1,
    page_size: 100,
  });
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.pagination.total_pages - 1) },
      (_, index) =>
        skillsService.listMine({
          page: index + 2,
          page_size: 100,
        })
    )
  );
  return [
    ...firstPage.data,
    ...remainingPages.flatMap((page) => page.data),
  ];
}

export function SkillsManager() {
  const [skills, setSkills] = React.useState<Skill[]>([]);
  const [skillStatus, setSkillStatus] = React.useState<
    "loading" | "ready" | "error"
  >("loading");
  const [skillError, setSkillError] = React.useState<string | null>(null);
  const [resumeRecords, setResumeRecords] = React.useState<ResumeSummary[]>([]);
  const [resumeStatus, setResumeStatus] = React.useState<
    "loading" | "ready" | "error"
  >("loading");
  const [resumeError, setResumeError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [skillNameInput, setSkillNameInput] = React.useState("");
  const [proficiency, setProficiency] =
    React.useState<SkillProficiency>("intermediate");
  const [yearsOfExperience, setYearsOfExperience] = React.useState("0");
  const [isAdding, setIsAdding] = React.useState(false);
  const [mutationError, setMutationError] = React.useState<string | null>(null);
  const [mutationMessage, setMutationMessage] = React.useState<string | null>(
    null
  );
  const [editingSkillId, setEditingSkillId] = React.useState<string | null>(
    null
  );
  const [editDraft, setEditDraft] = React.useState<SkillDraft | null>(null);
  const [isSavingEdit, setIsSavingEdit] = React.useState(false);
  const [confirmRemoveSkillId, setConfirmRemoveSkillId] = React.useState<
    string | null
  >(null);
  const [removingSkillId, setRemovingSkillId] = React.useState<string | null>(
    null
  );

  const loadSkills = React.useCallback(async () => {
    try {
      setSkills(await fetchAllUserSkills());
      setSkillStatus("ready");
    } catch (error) {
      setSkillError(normalizeApiError(error).message);
      setSkillStatus("error");
    }
  }, []);

  const loadResumeRecords = React.useCallback(async () => {
    try {
      const response = await resumeService.list();
      setResumeRecords(response.data);
      setResumeStatus("ready");
    } catch (error) {
      setResumeError(normalizeApiError(error).message);
      setResumeStatus("error");
    }
  }, []);

  const reload = React.useCallback(async () => {
    await Promise.all([loadSkills(), loadResumeRecords()]);
  }, [loadResumeRecords, loadSkills]);

  React.useEffect(() => {
    let cancelled = false;
    void fetchAllUserSkills()
      .then((data) => {
        if (cancelled) return;
        setSkills(data);
        setSkillStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setSkillError(normalizeApiError(error).message);
        setSkillStatus("error");
      });
    void resumeService
      .list()
      .then((response) => {
        if (cancelled) return;
        setResumeRecords(response.data);
        setResumeStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResumeError(normalizeApiError(error).message);
        setResumeStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSkills = React.useMemo(() => {
    const query = normalizedSkillName(search);
    return skills.filter((skill) => {
      const matchesSearch =
        !query ||
        normalizedSkillName(
          `${skillName(skill)} ${skill.normalized_name ?? ""}`
        ).includes(query);
      const matchesCategory =
        categoryFilter === "all" || skill.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [categoryFilter, search, skills]);

  const handleAddSkill = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMutationError(null);
    setMutationMessage(null);

    const name = skillNameInput.trim();
    if (!name) {
      setMutationError("Enter a skill name.");
      return;
    }
    if (name.length > 150) {
      setMutationError("Skill names must be 150 characters or fewer.");
      return;
    }

    const duplicate = skills.find(
      (skill) =>
        normalizedSkillName(skillName(skill)) === normalizedSkillName(name)
    );
    if (duplicate) {
      setMutationError(`${skillName(duplicate)} is already in your skills.`);
      return;
    }

    const years = Number(yearsOfExperience);
    if (!Number.isFinite(years) || years < 0 || years > 60) {
      setMutationError("Years of experience must be between 0 and 60.");
      return;
    }

    setIsAdding(true);
    try {
      const response = await skillsService.addMine({
        skill_name: name,
        proficiency,
        years_of_experience: years,
        source: "manual",
      });
      const savedSkill = response.data;
      setSkills((current) => {
        const existing = current.some(
          (skill) => skill.skill_id === savedSkill.skill_id
        );
        return existing
          ? current.map((skill) =>
              skill.skill_id === savedSkill.skill_id ? savedSkill : skill
            )
          : [savedSkill, ...current];
      });
      setSkillNameInput("");
      setYearsOfExperience("0");
      setMutationMessage(`${skillName(savedSkill)} was saved to your skills.`);
    } catch (error) {
      setMutationError(normalizeApiError(error).message);
    } finally {
      setIsAdding(false);
    }
  };

  const beginEdit = (skill: Skill) => {
    setEditingSkillId(skill.skill_id);
    setEditDraft({
      proficiency: skill.proficiency,
      years: String(skill.years_of_experience),
    });
    setMutationError(null);
    setMutationMessage(null);
  };

  const saveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingSkillId || !editDraft) return;

    const years = Number(editDraft.years);
    if (!Number.isFinite(years) || years < 0 || years > 60) {
      setMutationError("Years of experience must be between 0 and 60.");
      return;
    }

    setMutationError(null);
    setMutationMessage(null);
    setIsSavingEdit(true);
    try {
      const response = await skillsService.updateMine(editingSkillId, {
        proficiency: editDraft.proficiency,
        years_of_experience: years,
      });
      setSkills((current) =>
        current.map((skill) =>
          skill.skill_id === editingSkillId ? response.data : skill
        )
      );
      setEditingSkillId(null);
      setEditDraft(null);
      setMutationMessage(`${skillName(response.data)} was updated.`);
    } catch (error) {
      setMutationError(normalizeApiError(error).message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const removeSkill = async (skillId: string) => {
    setRemovingSkillId(skillId);
    setMutationError(null);
    setMutationMessage(null);
    try {
      await skillsService.removeMine(skillId);
      setSkills((current) =>
        current.filter((skill) => skill.skill_id !== skillId)
      );
      setConfirmRemoveSkillId(null);
      setMutationMessage("The skill was removed from your profile.");
    } catch (error) {
      setMutationError(normalizeApiError(error).message);
    } finally {
      setRemovingSkillId(null);
    }
  };

  const resumeExtractedCount = skills.filter(
    (skill) => skill.source === "resume"
  ).length;
  const categoryCount = new Set(
    skills.map((skill) => skill.category).filter(Boolean)
  ).size;
  const completedResumeCount = resumeRecords.filter(
    (resume) => resume.status === "completed"
  ).length;
  const activeResumeCount = resumeRecords.filter(
    (resume) => resume.status === "pending" || resume.status === "in_progress"
  ).length;
  const extractedFromResumes = resumeRecords.reduce(
    (total, resume) => total + resume.extracted_skill_count,
    0
  );

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Skill Intelligence
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
            My Skills
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Review skills returned by your resume processing and manage
            self-reported skills on your profile.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/resume">
            Manage resumes
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <DevelopmentApiNotice />

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Skills on profile"
          value={skillStatus === "ready" ? String(skills.length) : "—"}
          detail="Profile skills returned by the API"
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
        />
        <SummaryCard
          label="Resume extracted"
          value={skillStatus === "ready" ? String(resumeExtractedCount) : "—"}
          detail="Skills with source marked as resume"
          icon={<FileText className="h-4 w-4" aria-hidden="true" />}
        />
        <SummaryCard
          label="Categories"
          value={skillStatus === "ready" ? String(categoryCount) : "—"}
          detail="Distinct categories returned by the API"
          icon={<BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      <ResumeSkillStatus
        status={resumeStatus}
        error={resumeError}
        completedCount={completedResumeCount}
        activeCount={activeResumeCount}
        extractedCount={extractedFromResumes}
      />

      <Card>
        <CardHeader>
          <CardTitle>Add a skill manually</CardTitle>
          <CardDescription>
            The API classifies the skill name and saves it to your profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAddSkill}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="new-skill-name"
                className="text-sm font-medium text-text-primary"
              >
                Skill name
              </label>
              <Input
                id="new-skill-name"
                value={skillNameInput}
                onChange={(event) => setSkillNameInput(event.target.value)}
                placeholder="e.g. Data analysis"
                maxLength={150}
                required
                disabled={isAdding}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="new-skill-proficiency"
                className="text-sm font-medium text-text-primary"
              >
                Proficiency
              </label>
              <Select
                value={proficiency}
                onValueChange={(value) => {
                  if (isSkillProficiency(value)) setProficiency(value);
                }}
                disabled={isAdding}
              >
                <SelectTrigger id="new-skill-proficiency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROFICIENCY_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {formatLabel(level)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="new-skill-years"
                className="text-sm font-medium text-text-primary"
              >
                Years of experience
              </label>
              <Input
                id="new-skill-years"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={yearsOfExperience}
                onChange={(event) => setYearsOfExperience(event.target.value)}
                disabled={isAdding}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
              <Button
                type="submit"
                loading={isAdding}
                loadingText="Saving skill…"
              >
                <Plus aria-hidden="true" />
                Add skill
              </Button>
              <p className="text-xs text-text-muted">
                Skills are added as manually sourced; category is assigned by
                the backend.
              </p>
            </div>
          </form>
          {mutationError ? (
            <p
              role="alert"
              className="mt-4 rounded-md border border-status-error-border bg-status-error-soft px-3 py-2 text-sm text-status-error"
            >
              {mutationError}
            </p>
          ) : null}
          {mutationMessage ? (
            <p
              role="status"
              className="mt-4 rounded-md border border-status-success-border bg-status-success-soft px-3 py-2 text-sm text-status-success"
            >
              {mutationMessage}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <section aria-labelledby="skills-inventory-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="skills-inventory-heading"
              className="text-lg font-semibold text-navy-primary"
            >
              Skills inventory
            </h2>
            <p className="text-sm text-text-secondary">
              Search, filter, update proficiency and experience, or remove
              profile skills.
            </p>
          </div>
          {skillStatus === "ready" ? (
            <p className="text-xs text-text-muted">
              {filteredSkills.length} of {skills.length} shown
            </p>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_15rem]">
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your skills"
            aria-label="Search skills"
            onClear={() => setSearch("")}
          />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger aria-label="Filter skills by category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {SKILL_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {formatLabel(category)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {skillStatus === "loading" ? <LoadingState rows={2} /> : null}
        {skillStatus === "error" ? (
          <ErrorState
            title="Skills unavailable"
            description={skillError ?? "Your skills could not be loaded."}
            onRetry={() => {
              setSkillStatus("loading");
              setSkillError(null);
              setResumeStatus("loading");
              setResumeError(null);
              void reload();
            }}
          />
        ) : null}
        {skillStatus === "ready" && skills.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-12 text-center">
              <div className="rounded-full bg-blue-soft p-3 text-primary">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-navy-primary">
                No skills on your profile yet
              </h3>
              <p className="mt-1 max-w-md text-sm text-text-secondary">
                Add a skill manually above or upload a resume to see skills
                returned by resume processing.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link href="/resume">Upload a resume</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
        {skillStatus === "ready" &&
        skills.length > 0 &&
        filteredSkills.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-10 text-center">
              <h3 className="font-semibold text-navy-primary">
                No matching skills
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Try a different search or category filter.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                }}
              >
                Clear filters
              </Button>
            </CardContent>
          </Card>
        ) : null}
        {skillStatus === "ready" && filteredSkills.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {filteredSkills.map((skill) => (
              <SkillCard
                key={skill.skill_id}
                skill={skill}
                editing={editingSkillId === skill.skill_id}
                editDraft={editingSkillId === skill.skill_id ? editDraft : null}
                confirmingRemove={confirmRemoveSkillId === skill.skill_id}
                isSaving={isSavingEdit && editingSkillId === skill.skill_id}
                isRemoving={removingSkillId === skill.skill_id}
                onBeginEdit={() => beginEdit(skill)}
                onCancelEdit={() => {
                  setEditingSkillId(null);
                  setEditDraft(null);
                  setMutationError(null);
                }}
                onEditDraftChange={setEditDraft}
                onSaveEdit={(event) => void saveEdit(event)}
                onRequestRemove={() => setConfirmRemoveSkillId(skill.skill_id)}
                onConfirmRemove={() => void removeSkill(skill.skill_id)}
                onCancelRemove={() => setConfirmRemoveSkillId(null)}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-medium text-text-secondary">{label}</p>
          <p className="mt-2 text-2xl font-bold text-navy-primary">{value}</p>
          <p className="mt-1 text-xs text-text-muted">{detail}</p>
        </div>
        <div className="rounded-lg bg-blue-soft p-2 text-primary">{icon}</div>
      </CardContent>
    </Card>
  );
}

function ResumeSkillStatus({
  status,
  error,
  completedCount,
  activeCount,
  extractedCount,
}: {
  status: "loading" | "ready" | "error";
  error: string | null;
  completedCount: number;
  activeCount: number;
  extractedCount: number;
}) {
  let message: string;
  let variant: "info" | "warning" | "destructive" = "info";

  if (status === "loading") {
    message = "Checking resume processing status…";
  } else if (status === "error") {
    message = `Resume processing status could not be checked. ${error ?? ""}`.trim();
    variant = "warning";
  } else if (activeCount > 0 && completedCount === 0) {
    message = `${activeCount} resume${activeCount === 1 ? " is" : "s are"} still processing.`;
    variant = "warning";
  } else if (completedCount === 0) {
    message =
      "No resume has been processed successfully yet. Upload a PDF or DOCX to extract skills.";
  } else if (extractedCount === 0) {
    message =
      "A resume was processed, but its result contained no extracted skills.";
    variant = "warning";
  } else {
    message = `${completedCount} resume${completedCount === 1 ? "" : "s"} processed; ${extractedCount} extracted skill${extractedCount === 1 ? "" : "s"} returned across those results.`;
  }

  const variants = {
    info: "border-status-info-border bg-status-info-soft text-status-info",
    warning:
      "border-status-warning-border bg-status-warning-soft text-status-warning",
    destructive:
      "border-status-error-border bg-status-error-soft text-status-error",
  };

  return (
    <div
      role={status === "error" ? "alert" : "status"}
      className={`flex flex-col justify-between gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center ${variants[variant]}`}
    >
      <p className="text-sm">{message}</p>
      <Link
        href="/resume"
        className="shrink-0 text-sm font-semibold underline underline-offset-4"
      >
        Open Resume Management
      </Link>
    </div>
  );
}

function SkillCard({
  skill,
  editing,
  editDraft,
  confirmingRemove,
  isSaving,
  isRemoving,
  onBeginEdit,
  onCancelEdit,
  onEditDraftChange,
  onSaveEdit,
  onRequestRemove,
  onConfirmRemove,
  onCancelRemove,
}: {
  skill: Skill;
  editing: boolean;
  editDraft: SkillDraft | null;
  confirmingRemove: boolean;
  isSaving: boolean;
  isRemoving: boolean;
  onBeginEdit: () => void;
  onCancelEdit: () => void;
  onEditDraftChange: (draft: SkillDraft | null) => void;
  onSaveEdit: (event: React.FormEvent<HTMLFormElement>) => void;
  onRequestRemove: () => void;
  onConfirmRemove: () => void;
  onCancelRemove: () => void;
}) {
  const name = skillName(skill);

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h3 className="break-words font-semibold text-text-primary">
              {name}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">
                {skill.category ? formatLabel(skill.category) : "Uncategorized"}
              </Badge>
              <Badge variant={skill.source === "resume" ? "info" : "secondary"}>
                {sourceLabel(skill.source)}
              </Badge>
            </div>
          </div>
          {!editing ? (
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBeginEdit}
                aria-label={`Edit ${name}`}
              >
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-status-error hover:text-status-error"
                onClick={onRequestRemove}
                aria-label={`Remove ${name}`}
              >
                <Trash2 aria-hidden="true" />
                Remove
              </Button>
            </div>
          ) : null}
        </div>

        {editing && editDraft ? (
          <form
            onSubmit={onSaveEdit}
            className="grid gap-3 border-t border-border pt-4 sm:grid-cols-[1fr_1fr_auto]"
          >
            <label className="space-y-1.5 text-xs font-medium text-text-secondary">
              Proficiency
              <Select
                value={editDraft.proficiency}
                onValueChange={(value) => {
                  if (isSkillProficiency(value)) {
                    onEditDraftChange({
                      ...editDraft,
                      proficiency: value,
                    });
                  }
                }}
                disabled={isSaving}
              >
                <SelectTrigger aria-label={`Proficiency for ${name}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROFICIENCY_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {formatLabel(level)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="space-y-1.5 text-xs font-medium text-text-secondary">
              Years of experience
              <Input
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={editDraft.years}
                onChange={(event) =>
                  onEditDraftChange({
                    ...editDraft,
                    years: event.target.value,
                  })
                }
                disabled={isSaving}
              />
            </label>
            <div className="flex items-end gap-2">
              <Button
                type="submit"
                size="sm"
                loading={isSaving}
                loadingText="Saving…"
              >
                Save
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancelEdit}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3 text-xs text-text-secondary">
            <span>
              Proficiency:{" "}
              <strong className="font-semibold capitalize text-text-primary">
                {formatLabel(skill.proficiency)}
              </strong>
            </span>
            <span>
              Experience:{" "}
              <strong className="font-semibold text-text-primary">
                {skill.years_of_experience} years
              </strong>
            </span>
            {skill.source === "resume" ? (
              <span>
                Extraction confidence:{" "}
                <strong className="font-semibold text-text-primary">
                  {Math.round(skill.confidence * 100)}%
                </strong>
              </span>
            ) : null}
          </div>
        )}

        {confirmingRemove ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-status-warning-border bg-status-warning-soft px-3 py-2">
            <p className="text-sm text-status-warning">
              Remove {name} from your profile?
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={onConfirmRemove}
                loading={isRemoving}
                loadingText="Removing…"
              >
                Confirm
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancelRemove}
                disabled={isRemoving}
              >
                <X aria-hidden="true" />
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
