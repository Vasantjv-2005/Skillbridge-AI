"use client";

import * as React from "react";
import { CalendarDays, Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  INTENSITY_PRESETS,
  MAX_ROADMAP_WEEKLY_HOURS,
  MAX_STUDY_DAYS_PER_WEEK,
  MIN_ROADMAP_WEEKLY_HOURS,
  MIN_STUDY_DAYS_PER_WEEK,
} from "../demo-data";
import type {
  LearningIntensity,
  LearningScheduleConfig,
  WeeklyScheduleEntry,
} from "../types";

interface LearningSchedulePanelProps {
  config: LearningScheduleConfig;
  schedule: WeeklyScheduleEntry[];
  onConfigChange: (next: LearningScheduleConfig) => void;
}

export function LearningSchedulePanel({
  config,
  schedule,
  onConfigChange,
}: LearningSchedulePanelProps) {
  const [validationMessage, setValidationMessage] = React.useState<
    string | null
  >(null);

  const handleIntensitySelect = (intensity: LearningIntensity) => {
    const preset = INTENSITY_PRESETS[intensity];
    setValidationMessage(null);
    onConfigChange({
      ...config,
      intensity,
      weeklyHours: preset.weeklyHours,
      studyDaysPerWeek: preset.studyDaysPerWeek,
    });
  };

  const handleWeeklyHoursChange = (raw: string) => {
    const parsed = Number(raw);
    if (
      raw === "" ||
      !Number.isFinite(parsed) ||
      parsed < MIN_ROADMAP_WEEKLY_HOURS ||
      parsed > MAX_ROADMAP_WEEKLY_HOURS
    ) {
      setValidationMessage(
        `Weekly hours must be between ${MIN_ROADMAP_WEEKLY_HOURS} and ${MAX_ROADMAP_WEEKLY_HOURS}.`
      );
      return;
    }
    setValidationMessage(null);
    onConfigChange({
      ...config,
      weeklyHours: Math.round(parsed),
    });
  };

  const handleStudyDaysChange = (raw: string) => {
    const parsed = Number(raw);
    if (
      raw === "" ||
      !Number.isFinite(parsed) ||
      parsed < MIN_STUDY_DAYS_PER_WEEK ||
      parsed > MAX_STUDY_DAYS_PER_WEEK
    ) {
      setValidationMessage(
        `Study days per week must be between ${MIN_STUDY_DAYS_PER_WEEK} and ${MAX_STUDY_DAYS_PER_WEEK}.`
      );
      return;
    }
    setValidationMessage(null);
    onConfigChange({
      ...config,
      studyDaysPerWeek: Math.round(parsed),
    });
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
          <CardTitle className="text-lg font-semibold text-navy-primary">
            4. Illustrative Weekly Learning Schedule
          </CardTitle>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Adjust weekly hours, study days, intensity, and start date to
          recalculate your week-by-week schedule.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Intensity Presets */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-text-primary">
            Preferred Learning Intensity
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(Object.keys(INTENSITY_PRESETS) as LearningIntensity[]).map(
              (key) => {
                const preset = INTENSITY_PRESETS[key];
                const isSelected = config.intensity === key;
                return (
                  <Button
                    key={key}
                    type="button"
                    variant={isSelected ? "navy" : "outline"}
                    onClick={() => handleIntensitySelect(key)}
                    className="h-auto flex-col items-start gap-0.5 px-3.5 py-2.5 text-left"
                  >
                    <span className="text-sm font-semibold">{preset.label}</span>
                    <span
                      className={`text-[11px] font-normal ${
                        isSelected ? "text-blue-light" : "text-text-secondary"
                      }`}
                    >
                      {preset.description}
                    </span>
                  </Button>
                );
              }
            )}
          </div>
        </div>

        {/* Numeric & Date Controls */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label
              htmlFor="roadmap-weekly-hours"
              className="block text-xs font-medium text-text-primary"
            >
              Available Hours / Week (1–50)
            </label>
            <Input
              id="roadmap-weekly-hours"
              type="number"
              min={MIN_ROADMAP_WEEKLY_HOURS}
              max={MAX_ROADMAP_WEEKLY_HOURS}
              value={config.weeklyHours}
              onChange={(e) => handleWeeklyHoursChange(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="roadmap-study-days"
              className="block text-xs font-medium text-text-primary"
            >
              Study Days / Week (1–7)
            </label>
            <Input
              id="roadmap-study-days"
              type="number"
              min={MIN_STUDY_DAYS_PER_WEEK}
              max={MAX_STUDY_DAYS_PER_WEEK}
              value={config.studyDaysPerWeek}
              onChange={(e) => handleStudyDaysChange(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="roadmap-start-date"
              className="block text-xs font-medium text-text-primary"
            >
              Illustrative Start Date
            </label>
            <Input
              id="roadmap-start-date"
              type="date"
              value={config.startDate}
              onChange={(e) => {
                if (e.target.value) {
                  setValidationMessage(null);
                  onConfigChange({ ...config, startDate: e.target.value });
                }
              }}
            />
          </div>
        </div>

        {validationMessage ? (
          <p className="text-xs text-status-error" role="alert">
            {validationMessage}
          </p>
        ) : null}

        <div className="flex items-start gap-2 rounded-md bg-blue-soft/60 px-3 py-2 text-xs text-text-secondary">
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Schedule dates and weekly blocks are illustrative estimates packed
            sequentially at {config.weeklyHours} hrs/week (~
            {Number((config.weeklyHours / config.studyDaysPerWeek).toFixed(1))}{" "}
            hrs/study day) and are not guaranteed completion dates.
          </span>
        </div>

        {/* Weekly Schedule Table */}
        {schedule.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-text-secondary">
            No scheduled tasks generated for the current selection.
          </div>
        ) : (
          <div className="space-y-3">
            {schedule.map((week) => (
              <div
                key={week.weekNumber}
                className="rounded-md border border-border bg-background/60 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-navy-primary">
                    {week.weekLabel}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" size="sm">
                      {week.estimatedHours} hrs (~{week.hoursPerStudyDay} hrs/day)
                    </Badge>
                    {week.milestones.map((milestone) => (
                      <Badge key={milestone} variant="teal" size="sm">
                        Milestone: {milestone}
                      </Badge>
                    ))}
                  </div>
                </div>

                <ul className="space-y-1.5">
                  {week.tasks.map((alloc, idx) => (
                    <li
                      key={`${week.weekNumber}-${alloc.taskId}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-border/70 bg-card px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-text-primary">
                        {alloc.title}
                        {alloc.isContinuation ? " (Continued)" : ""}
                      </span>
                      <span className="text-text-secondary">
                        {alloc.allocatedHours} hrs
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
                  <span>Skills covered:</span>
                  {week.skillsCovered.map((skill) => (
                    <Badge key={skill} variant="outline" size="sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
