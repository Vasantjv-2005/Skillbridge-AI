"use client";

import * as React from "react";
import { BookmarkPlus, FolderOpen, Info, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { SavedRoadmapRecord } from "../types";

interface SavedRoadmapsPanelProps {
  savedRoadmaps: SavedRoadmapRecord[];
  corruptedRecovered: boolean;
  canSaveCurrent: boolean;
  defaultRoadmapName: string;
  onSaveRoadmap: (customName: string) => {
    saved: boolean;
    duplicateFound: boolean;
    updatedExisting: boolean;
    reason?: string;
  };
  onOpenRoadmap: (record: SavedRoadmapRecord) => void;
  onDeleteRoadmap: (id: string) => void;
}

export function SavedRoadmapsPanel({
  savedRoadmaps,
  corruptedRecovered,
  canSaveCurrent,
  defaultRoadmapName,
  onSaveRoadmap,
  onOpenRoadmap,
  onDeleteRoadmap,
}: SavedRoadmapsPanelProps) {
  const [nameInput, setNameInput] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveCurrent) {
      setFeedback("Select valid current and target careers before saving.");
      return;
    }

    const finalName = nameInput.trim() || defaultRoadmapName;
    const outcome = onSaveRoadmap(finalName);

    if (!outcome.saved) {
      setFeedback(outcome.reason ?? "Unable to save roadmap locally.");
      return;
    }

    setNameInput("");
    if (outcome.updatedExisting) {
      setFeedback(
        `Updated existing saved roadmap "${finalName}" with your latest schedule and progress (duplicate prevented).`
      );
    } else {
      setFeedback(`Saved "${finalName}" locally in this browser.`);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-navy-primary">
          6. Save & Manage Roadmaps (Local Browser Storage)
        </CardTitle>
        <p className="mt-1 text-sm text-text-secondary">
          Save your generated roadmap and tracked progress locally, reopen any
          saved roadmap to continue tracking, or remove old plans.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {corruptedRecovered ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-status-warning-border bg-status-warning-soft px-3 py-2 text-xs text-status-warning"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Corrupted or invalid local roadmap entries were detected and
              safely recovered.
            </span>
          </div>
        ) : null}

        <form
          onSubmit={handleSave}
          className="flex flex-col gap-3 rounded-md border border-border bg-background/60 p-3.5 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1">
            <label
              htmlFor="saved-roadmap-name"
              className="block text-xs font-medium text-text-primary"
            >
              Roadmap Name (optional)
            </label>
            <Input
              id="saved-roadmap-name"
              placeholder={defaultRoadmapName || "e.g., Data Scientist Plan"}
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setFeedback(null);
              }}
              maxLength={80}
            />
          </div>
          <Button type="submit" variant="navy" disabled={!canSaveCurrent}>
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Save Roadmap
          </Button>
        </form>

        {feedback ? (
          <p className="text-xs font-medium text-teal-accent" role="status">
            {feedback}
          </p>
        ) : null}

        {savedRoadmaps.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-text-secondary">
            No saved roadmaps yet. Click{" "}
            <span className="font-medium text-text-primary">Save Roadmap</span>{" "}
            above to store your current plan locally.
          </div>
        ) : (
          <div className="space-y-3">
            {savedRoadmaps.map((record) => (
              <div
                key={record.id}
                className="flex flex-col justify-between gap-3 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-navy-primary truncate">
                      {record.name}
                    </p>
                    <Badge variant="teal" size="sm">
                      {record.overallProgressPercentage}% complete
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {record.scheduleConfig.weeklyHours} hrs/wk
                    </Badge>
                  </div>
                  <p className="text-xs text-text-secondary">
                    {record.fromCareerTitle} → {record.toCareerTitle} •{" "}
                    {record.minimumAdditionalCount} additional skills (
                    {record.criticalRemainingCount} critical) •{" "}
                    {record.totalEstimatedHours} hrs total
                  </p>
                  <p className="text-[11px] text-text-muted">
                    Saved {record.savedAt.slice(0, 10)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onOpenRoadmap(record);
                      setFeedback(
                        `Opened "${record.name}" and restored tracked progress.`
                      );
                    }}
                  >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Open
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      onDeleteRoadmap(record.id);
                      setFeedback(`Deleted "${record.name}".`);
                    }}
                    aria-label={`Delete saved roadmap ${record.name}`}
                  >
                    <Trash2
                      className="h-4 w-4 text-status-error"
                      aria-hidden="true"
                    />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
