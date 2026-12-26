"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { Plus, RotateCcw, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MAX_WEEKLY_HOURS, MIN_WEEKLY_HOURS } from "../demo-data";
import type { SimulationScenario } from "../simulation-types";

interface ScenarioComparisonPanelProps {
  scenarios: SimulationScenario[];
  activeWeeklyHours: number;
  onAddScenario: (weeklyHours: number) => string | null;
  onRemoveScenario: (scenarioId: string) => void;
  onApplyScenarioHours: (weeklyHours: number) => void;
  onResetScenarios: () => void;
}

const emptySubscribe = () => () => {};

export function ScenarioComparisonPanel({
  scenarios,
  activeWeeklyHours,
  onAddScenario,
  onRemoveScenario,
  onApplyScenarioHours,
  onResetScenarios,
}: ScenarioComparisonPanelProps) {
  const [customHours, setCustomHours] = React.useState("20");
  const [error, setError] = React.useState<string | null>(null);
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customHours);
    if (
      !Number.isFinite(parsed) ||
      parsed < MIN_WEEKLY_HOURS ||
      parsed > MAX_WEEKLY_HOURS
    ) {
      setError(
        `Enter weekly hours between ${MIN_WEEKLY_HOURS} and ${MAX_WEEKLY_HOURS}.`
      );
      return;
    }

    const validationError = onAddScenario(Math.round(parsed));
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-semibold text-navy-primary">
              5. Scenario Comparison
            </CardTitle>
            <p className="mt-1 text-sm text-text-secondary">
              Compare how changing your weekly learning commitment affects
              illustrative preparation duration.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setError(null);
              onResetScenarios();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset 5 / 10 / 15 hrs
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-background/60 p-3.5"
        >
          <div className="space-y-1">
            <label
              htmlFor="custom-scenario-hours"
              className="block text-xs font-medium text-text-primary"
            >
              Add Custom Scenario (hrs/week)
            </label>
            <Input
              id="custom-scenario-hours"
              type="number"
              min={MIN_WEEKLY_HOURS}
              max={MAX_WEEKLY_HOURS}
              value={customHours}
              onChange={(e) => {
                setCustomHours(e.target.value);
                setError(null);
              }}
              className="w-36"
            />
          </div>
          <Button type="submit" size="sm" variant="navy">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Scenario
          </Button>
          {error ? (
            <p className="w-full text-xs text-status-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>

        {scenarios.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-text-secondary">
            No comparison scenarios active. Add a weekly-hours scenario above or
            reset to defaults (5, 10, 15 hrs/week).
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <tr>
                    <th className="px-4 py-2.5">Scenario</th>
                    <th className="px-4 py-2.5">Effort</th>
                    <th className="px-4 py-2.5">Est. Duration</th>
                    <th className="px-4 py-2.5">Readiness</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {scenarios.map((scenario) => {
                    const isCurrent =
                      scenario.weeklyHours === activeWeeklyHours;

                    return (
                      <tr
                        key={scenario.id}
                        className={
                          isCurrent ? "bg-blue-soft/40" : "hover:bg-muted/30"
                        }
                      >
                        <td className="px-4 py-3 font-medium text-navy-primary">
                          <div className="flex flex-wrap items-center gap-2">
                            <span>{scenario.label}</span>
                            {isCurrent ? (
                              <Badge variant="secondary" size="sm">
                                Active
                              </Badge>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-text-secondary">
                          {scenario.totalLearningHours} hrs
                        </td>
                        <td className="px-4 py-3 font-medium text-text-primary">
                          {scenario.estimatedWeeks === 0
                            ? "0 wks"
                            : `${scenario.estimatedWeeks} wks (~${scenario.estimatedMonths} mos)`}
                        </td>
                        <td className="px-4 py-3 text-text-secondary">
                          {scenario.readinessScore}%
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {!isCurrent ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  onApplyScenarioHours(scenario.weeklyHours)
                                }
                              >
                                Use
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="ghost"
                              onClick={() => onRemoveScenario(scenario.id)}
                              aria-label={`Remove ${scenario.label} scenario`}
                            >
                              <Trash2
                                className="h-4 w-4 text-text-secondary"
                                aria-hidden="true"
                              />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-2 rounded-md border border-border bg-card p-3">
              <p className="mb-2 text-xs font-semibold text-navy-primary">
                Estimated Weeks by Weekly Commitment
              </p>
              {isMounted ? (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={scenarios}
                      margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#475569" }}
                      />
                      <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                      <RechartsTooltip />
                      <Bar
                        dataKey="estimatedWeeks"
                        name="Estimated Weeks"
                        fill="#172554"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-52 items-center justify-center text-xs text-text-secondary">
                  Loading scenario chart…
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
