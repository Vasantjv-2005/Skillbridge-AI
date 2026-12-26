"use client";

import * as React from "react";
import { BookmarkPlus, FolderOpen, Info, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { SavedSimulationRecord } from "../simulation-types";

interface SavedSimulationsPanelProps {
  savedSimulations: SavedSimulationRecord[];
  corruptedStorageRecovered: boolean;
  canSaveCurrent: boolean;
  defaultSimulationName: string;
  onSaveSimulation: (customName: string) => boolean;
  onOpenSimulation: (record: SavedSimulationRecord) => void;
  onDeleteSimulation: (id: string) => void;
}

export function SavedSimulationsPanel({
  savedSimulations,
  corruptedStorageRecovered,
  canSaveCurrent,
  defaultSimulationName,
  onSaveSimulation,
  onOpenSimulation,
  onDeleteSimulation,
}: SavedSimulationsPanelProps) {
  const [simulationName, setSimulationName] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveCurrent) {
      setFeedback("Select valid current and target careers before saving.");
      return;
    }

    const finalName = simulationName.trim() || defaultSimulationName;
    const ok = onSaveSimulation(finalName);
    if (ok) {
      setSimulationName("");
      setFeedback(`Saved "${finalName}" locally in this browser.`);
    } else {
      setFeedback("Unable to save simulation in browser storage.");
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-navy-primary">
          6. Saved Simulations (Local Browser Storage)
        </CardTitle>
        <p className="mt-1 text-sm text-text-secondary">
          Save transition scenarios locally to reopen or compare later. Only
          non-sensitive simulation inputs and estimates are stored.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {corruptedStorageRecovered ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-status-warning-border bg-status-warning-soft px-3 py-2 text-xs text-status-warning"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Invalid or corrupted local simulation entries were detected and
              safely cleared.
            </span>
          </div>
        ) : null}

        <form
          onSubmit={handleSave}
          className="flex flex-col gap-3 rounded-md border border-border bg-background/60 p-3.5 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1">
            <label
              htmlFor="simulation-save-name"
              className="block text-xs font-medium text-text-primary"
            >
              Simulation Name (optional)
            </label>
            <Input
              id="simulation-save-name"
              placeholder={defaultSimulationName || "e.g., SWE to Data Scientist"}
              value={simulationName}
              onChange={(e) => {
                setSimulationName(e.target.value);
                setFeedback(null);
              }}
              maxLength={80}
            />
          </div>
          <Button
            type="submit"
            variant="navy"
            size="default"
            disabled={!canSaveCurrent}
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Save Simulation
          </Button>
        </form>

        {feedback ? (
          <p className="text-xs font-medium text-teal-accent" role="status">
            {feedback}
          </p>
        ) : null}

        {savedSimulations.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-text-secondary">
            No saved simulations yet. Configure a transition above and click{" "}
            <span className="font-medium text-text-primary">
              Save Simulation
            </span>{" "}
            to store it locally.
          </div>
        ) : (
          <div className="space-y-3">
            {savedSimulations.map((record) => (
              <div
                key={record.id}
                className="flex flex-col justify-between gap-3 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-navy-primary truncate">
                      {record.name}
                    </p>
                    <Badge variant="secondary" size="sm">
                      {record.readinessScore}% readiness
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {record.weeklyHours} hrs/wk
                    </Badge>
                  </div>
                  <p className="text-xs text-text-secondary">
                    {record.fromCareerTitle} → {record.toCareerTitle} •{" "}
                    {record.totalLearningHours} hrs • {record.estimatedWeeks}{" "}
                    wks (~{record.estimatedMonths} mos) • Budget $
                    {record.totalBudget.toLocaleString()}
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
                      onOpenSimulation(record);
                      setFeedback(`Loaded "${record.name}".`);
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
                      onDeleteSimulation(record.id);
                      setFeedback(`Deleted "${record.name}".`);
                    }}
                    aria-label={`Delete saved simulation ${record.name}`}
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
