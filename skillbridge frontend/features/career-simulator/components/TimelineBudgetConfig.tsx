"use client";

import * as React from "react";
import { Clock, DollarSign, Info, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DEFAULT_COST_BREAKDOWN,
  MAX_WEEKLY_HOURS,
  MIN_WEEKLY_HOURS,
  SCENARIO_PRESET_HOURS,
} from "../demo-data";
import { calculateTotalBudget } from "../calculation-utils";
import type { SimulationCostBreakdown } from "../simulation-types";

interface TimelineBudgetConfigProps {
  weeklyHours: number;
  costBreakdown: SimulationCostBreakdown;
  onWeeklyHoursChange: (hours: number) => void;
  onCostChange: (field: keyof SimulationCostBreakdown, amount: number) => void;
  onResetBudget: () => void;
}

const COST_FIELDS: Array<{
  key: keyof SimulationCostBreakdown;
  label: string;
  helper: string;
}> = [
  {
    key: "learningResources",
    label: "Learning Resources ($)",
    helper: "Books, guides, or sandbox materials",
  },
  {
    key: "courses",
    label: "Courses ($)",
    helper: "Self-paced or structured courses",
  },
  {
    key: "certifications",
    label: "Certifications ($)",
    helper: "Exam or credential prep fees",
  },
  {
    key: "other",
    label: "Other Expenses ($)",
    helper: "Practice labs, tooling, or misc.",
  },
];

export function TimelineBudgetConfig({
  weeklyHours,
  costBreakdown,
  onWeeklyHoursChange,
  onCostChange,
  onResetBudget,
}: TimelineBudgetConfigProps) {
  const [hoursError, setHoursError] = React.useState<string | null>(null);
  const totalBudget = calculateTotalBudget(costBreakdown);

  const handleHoursInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") {
      setHoursError(
        `Enter a weekly commitment between ${MIN_WEEKLY_HOURS} and ${MAX_WEEKLY_HOURS} hours.`
      );
      return;
    }

    const parsed = Number(raw);
    if (
      !Number.isFinite(parsed) ||
      parsed < MIN_WEEKLY_HOURS ||
      parsed > MAX_WEEKLY_HOURS
    ) {
      setHoursError(
        `Weekly hours must be between ${MIN_WEEKLY_HOURS} and ${MAX_WEEKLY_HOURS}.`
      );
      return;
    }

    setHoursError(null);
    onWeeklyHoursChange(Math.round(parsed));
  };

  const handleCostInputChange = (
    field: keyof SimulationCostBreakdown,
    value: string
  ) => {
    if (value === "") {
      onCostChange(field, 0);
      return;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return;
    }
    onCostChange(field, Math.round(parsed * 100) / 100);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Timeline Configuration */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-lg font-semibold text-navy-primary">
              3. Weekly Learning Commitment
            </CardTitle>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Adjust how many hours per week you can dedicate to skill building.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="weekly-hours-input"
                className="text-sm font-medium text-text-primary"
              >
                Available Hours / Week
              </label>
              <span className="text-sm font-semibold text-navy-primary">
                {weeklyHours} hrs/week
              </span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={MIN_WEEKLY_HOURS}
                max={MAX_WEEKLY_HOURS}
                value={weeklyHours}
                onChange={(e) => {
                  setHoursError(null);
                  onWeeklyHoursChange(Number(e.target.value));
                }}
                aria-label="Weekly learning hours slider"
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <Input
                id="weekly-hours-input"
                type="number"
                min={MIN_WEEKLY_HOURS}
                max={MAX_WEEKLY_HOURS}
                value={weeklyHours}
                onChange={handleHoursInputChange}
                className="w-24 shrink-0"
                aria-label="Weekly learning hours number"
              />
            </div>

            {hoursError ? (
              <p className="text-xs text-status-error" role="alert">
                {hoursError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-text-secondary">
              Quick presets:
            </span>
            {[...SCENARIO_PRESET_HOURS, 20].map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={weeklyHours === preset ? "default" : "outline"}
                onClick={() => {
                  setHoursError(null);
                  onWeeklyHoursChange(preset);
                }}
              >
                {preset} hrs/wk
              </Button>
            ))}
          </div>

          <p className="flex items-start gap-2 rounded-md bg-blue-soft/60 px-3 py-2 text-xs text-text-secondary">
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Timeline estimates are illustrative projections based on demo
              skill gaps and weekly hours, not guaranteed completion dates.
            </span>
          </p>
        </CardContent>
      </Card>

      {/* Budget Configuration */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DollarSign
                className="h-4 w-4 text-teal-accent"
                aria-hidden="true"
              />
              <CardTitle className="text-lg font-semibold text-navy-primary">
                4. Optional Preparation Budget
              </CardTitle>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetBudget}
              disabled={
                costBreakdown.learningResources ===
                  DEFAULT_COST_BREAKDOWN.learningResources &&
                costBreakdown.courses === DEFAULT_COST_BREAKDOWN.courses &&
                costBreakdown.certifications ===
                  DEFAULT_COST_BREAKDOWN.certifications &&
                costBreakdown.other === DEFAULT_COST_BREAKDOWN.other
              }
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Defaults
            </Button>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Configure optional illustrative budget estimates for your transition
            plan.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {COST_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1">
                <label
                  htmlFor={`cost-${field.key}`}
                  className="block text-xs font-medium text-text-primary"
                >
                  {field.label}
                </label>
                <Input
                  id={`cost-${field.key}`}
                  type="number"
                  min={0}
                  step={10}
                  value={costBreakdown[field.key]}
                  onChange={(e) =>
                    handleCostInputChange(field.key, e.target.value)
                  }
                />
                <p className="text-[11px] text-text-muted">{field.helper}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3.5 py-2.5">
            <span className="text-sm font-medium text-text-secondary">
              Estimated Total Budget
            </span>
            <span className="text-lg font-bold text-navy-primary">
              ${totalBudget.toLocaleString()}
            </span>
          </div>

          <p className="flex items-start gap-2 rounded-md bg-status-warning-soft px-3 py-2 text-xs text-status-warning">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Amounts shown are user-entered or illustrative placeholders — not
              verified market prices or live course listings.
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
