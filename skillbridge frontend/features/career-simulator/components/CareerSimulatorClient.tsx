"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import {
  DEFAULT_COST_BREAKDOWN,
  DEFAULT_WEEKLY_HOURS,
  getDefaultSimulatorSkills,
  SCENARIO_PRESET_HOURS,
  SIMULATOR_CAREERS,
} from "../demo-data";
import {
  buildComparisonScenario,
  clampWeeklyHours,
  runCareerTransitionSimulation,
} from "../calculation-utils";
import {
  addSavedSimulation,
  getSavedSimulationsServerSnapshot,
  getSavedSimulationsSnapshot,
  removeSavedSimulation,
  subscribeSavedSimulations,
} from "../storage-utils";
import type {
  SavedSimulationRecord,
  SimulationCostBreakdown,
  SimulationScenario,
} from "../simulation-types";
import { SimulationCareerSelector } from "./SimulationCareerSelector";
import { SimulationSkillsPanel } from "./SimulationSkillsPanel";
import { TimelineBudgetConfig } from "./TimelineBudgetConfig";
import { SimulationResultsDashboard } from "./SimulationResultsDashboard";
import { ScenarioComparisonPanel } from "./ScenarioComparisonPanel";
import { SavedSimulationsPanel } from "./SavedSimulationsPanel";

export function CareerSimulatorClient() {
  const searchParams = useSearchParams();

  const initialCareerPair = React.useMemo(() => {
    const queryFrom = searchParams.get("fromCareerId");
    const queryTo =
      searchParams.get("toCareerId") ?? searchParams.get("targetCareerId");

    const validFrom = SIMULATOR_CAREERS.find((c) => c.id === queryFrom);
    const validTo = SIMULATOR_CAREERS.find((c) => c.id === queryTo);

    if (validFrom && validTo && validFrom.id !== validTo.id) {
      return { fromId: validFrom.id, toId: validTo.id };
    }
    if (validTo) {
      const fallbackFrom =
        SIMULATOR_CAREERS.find((c) => c.id !== validTo.id)?.id ?? "1";
      return { fromId: fallbackFrom, toId: validTo.id };
    }
    if (validFrom) {
      const fallbackTo =
        SIMULATOR_CAREERS.find((c) => c.id !== validFrom.id)?.id ?? "4";
      return { fromId: validFrom.id, toId: fallbackTo };
    }

    return {
      fromId: SIMULATOR_CAREERS[0]?.id ?? "1",
      toId: SIMULATOR_CAREERS[3]?.id ?? SIMULATOR_CAREERS[1]?.id ?? "2",
    };
  }, [searchParams]);

  const [fromCareerId, setFromCareerId] = React.useState<string>(
    initialCareerPair.fromId
  );
  const [toCareerId, setToCareerId] = React.useState<string>(
    initialCareerPair.toId
  );
  const [careerValidationError, setCareerValidationError] = React.useState<
    string | null
  >(null);

  const [userSkills, setUserSkills] = React.useState<DemoSkill[]>(() =>
    getDefaultSimulatorSkills()
  );
  const [weeklyHours, setWeeklyHours] = React.useState<number>(
    DEFAULT_WEEKLY_HOURS
  );
  const [costBreakdown, setCostBreakdown] =
    React.useState<SimulationCostBreakdown>(() => ({
      ...DEFAULT_COST_BREAKDOWN,
    }));

  const [scenarioHoursList, setScenarioHoursList] = React.useState<number[]>(
    () => [...SCENARIO_PRESET_HOURS]
  );

  const { records: savedSimulations, corruptedRecovered } =
    React.useSyncExternalStore(
      subscribeSavedSimulations,
      getSavedSimulationsSnapshot,
      getSavedSimulationsServerSnapshot
    );

  const fromCareer = React.useMemo(
    () => SIMULATOR_CAREERS.find((c) => c.id === fromCareerId) ?? null,
    [fromCareerId]
  );

  const toCareer = React.useMemo(
    () => SIMULATOR_CAREERS.find((c) => c.id === toCareerId) ?? null,
    [toCareerId]
  );

  const simulationResult = React.useMemo(() => {
    if (!fromCareer || !toCareer || fromCareer.id === toCareer.id) {
      return null;
    }

    return runCareerTransitionSimulation({
      fromCareer,
      toCareer,
      userSkills,
      weeklyHours,
      costBreakdown,
    });
  }, [fromCareer, toCareer, userSkills, weeklyHours, costBreakdown]);

  const comparisonScenarios: SimulationScenario[] = React.useMemo(() => {
    if (!simulationResult) return [];
    return scenarioHoursList.map((hours) =>
      buildComparisonScenario(
        simulationResult,
        hours,
        `${hours} hrs/week`,
        SCENARIO_PRESET_HOURS.includes(hours)
      )
    );
  }, [simulationResult, scenarioHoursList]);

  const handleFromCareerChange = (nextId: string) => {
    if (nextId === toCareerId) {
      setCareerValidationError(
        "Current career and target career cannot be the same. Please select two different roles."
      );
      return;
    }
    setCareerValidationError(null);
    setFromCareerId(nextId);
  };

  const handleToCareerChange = (nextId: string) => {
    if (nextId === fromCareerId) {
      setCareerValidationError(
        "Target career must differ from your current career."
      );
      return;
    }
    setCareerValidationError(null);
    setToCareerId(nextId);
  };

  const handleSwapCareers = () => {
    if (!fromCareerId || !toCareerId || fromCareerId === toCareerId) return;
    setCareerValidationError(null);
    setFromCareerId(toCareerId);
    setToCareerId(fromCareerId);
  };

  const handleSkillProficiencyChange = (
    skillName: string,
    proficiency: ProficiencyLevel
  ) => {
    setUserSkills((prev) =>
      prev.map((skill) =>
        skill.name === skillName ? { ...skill, proficiency } : skill
      )
    );
  };

  const handleCostChange = (
    field: keyof SimulationCostBreakdown,
    amount: number
  ) => {
    setCostBreakdown((prev) => ({
      ...prev,
      [field]: amount,
    }));
  };

  const handleAddScenario = (hours: number): string | null => {
    const normalized = clampWeeklyHours(hours);
    if (scenarioHoursList.includes(normalized)) {
      return `A ${normalized} hrs/week scenario is already in the comparison table.`;
    }
    setScenarioHoursList((prev) =>
      [...prev, normalized].sort((a, b) => a - b)
    );
    return null;
  };

  const handleRemoveScenario = (scenarioId: string) => {
    const hoursStr = scenarioId.replace("scenario-", "");
    const hoursNum = Number(hoursStr);
    setScenarioHoursList((prev) => prev.filter((h) => h !== hoursNum));
  };

  const handleResetAll = () => {
    setFromCareerId(SIMULATOR_CAREERS[0]?.id ?? "1");
    setToCareerId(SIMULATOR_CAREERS[3]?.id ?? "2");
    setCareerValidationError(null);
    setUserSkills(getDefaultSimulatorSkills());
    setWeeklyHours(DEFAULT_WEEKLY_HOURS);
    setCostBreakdown({ ...DEFAULT_COST_BREAKDOWN });
    setScenarioHoursList([...SCENARIO_PRESET_HOURS]);
  };

  const handleSaveSimulation = (customName: string): boolean => {
    if (!simulationResult) return false;

    const record: SavedSimulationRecord = {
      id: `saved-${Date.now()}`,
      name: customName,
      savedAt: new Date().toISOString(),
      fromCareerId: simulationResult.fromCareer.id,
      fromCareerTitle: simulationResult.fromCareer.title,
      toCareerId: simulationResult.toCareer.id,
      toCareerTitle: simulationResult.toCareer.title,
      weeklyHours: simulationResult.weeklyHours,
      costBreakdown: { ...simulationResult.costBreakdown },
      skills: userSkills.map((s) => ({ ...s })),
      readinessScore: simulationResult.readiness.overallScore,
      difficulty: simulationResult.difficulty,
      totalLearningHours: simulationResult.totalLearningHours,
      estimatedWeeks: simulationResult.estimatedWeeks,
      estimatedMonths: simulationResult.estimatedMonths,
      totalBudget: simulationResult.totalBudget,
    };

    addSavedSimulation(record);
    return true;
  };

  const handleOpenSimulation = (record: SavedSimulationRecord) => {
    const validFrom = SIMULATOR_CAREERS.some(
      (c) => c.id === record.fromCareerId
    );
    const validTo = SIMULATOR_CAREERS.some((c) => c.id === record.toCareerId);
    if (!validFrom || !validTo || record.fromCareerId === record.toCareerId) {
      setCareerValidationError(
        "The saved simulation references a career pair that is no longer available."
      );
      return;
    }

    setCareerValidationError(null);
    setFromCareerId(record.fromCareerId);
    setToCareerId(record.toCareerId);
    setUserSkills(record.skills.map((s) => ({ ...s })));
    setWeeklyHours(clampWeeklyHours(record.weeklyHours));
    setCostBreakdown({ ...record.costBreakdown });
  };

  const handleDeleteSimulation = (id: string) => {
    removeSavedSimulation(id);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-navy-primary sm:text-4xl">
                Career Transition Simulator
              </h1>
              <Badge variant="secondary">Frontend Demo Model</Badge>
            </div>
            <p className="mt-2 max-w-3xl text-sm text-text-secondary sm:text-base">
              Model a transition from your current role to a target career by
              testing skill proficiencies, weekly study commitments, and
              illustrative preparation budgets.
            </p>
          </div>
          <Button
            type="button"
            variant="navy"
            size="sm"
            onClick={() => {
              setCareerValidationError(null);
              setWeeklyHours((prev) => clampWeeklyHours(prev));
            }}
            className="self-start"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Recalculate
          </Button>
        </div>

        {/* 1. Career Selection */}
        <SimulationCareerSelector
          careers={SIMULATOR_CAREERS}
          fromCareerId={fromCareerId}
          toCareerId={toCareerId}
          fromCareer={fromCareer}
          toCareer={toCareer}
          validationError={careerValidationError}
          onFromCareerChange={handleFromCareerChange}
          onToCareerChange={handleToCareerChange}
          onSwapCareers={handleSwapCareers}
          onResetSimulation={handleResetAll}
        />

        {/* 2. Current Skills Assessment */}
        <SimulationSkillsPanel
          userSkills={userSkills}
          skillAssessments={simulationResult?.skillAssessments ?? []}
          targetCareerTitle={toCareer?.title ?? null}
          onSkillProficiencyChange={handleSkillProficiencyChange}
          onResetSkills={() => setUserSkills(getDefaultSimulatorSkills())}
        />

        {/* 3 & 4. Timeline and Budget Configuration */}
        <TimelineBudgetConfig
          weeklyHours={weeklyHours}
          costBreakdown={costBreakdown}
          onWeeklyHoursChange={(hours) =>
            setWeeklyHours(clampWeeklyHours(hours))
          }
          onCostChange={handleCostChange}
          onResetBudget={() => setCostBreakdown({ ...DEFAULT_COST_BREAKDOWN })}
        />

        {/* Results & Scenario Comparison */}
        {simulationResult ? (
          <>
            <SimulationResultsDashboard result={simulationResult} />
            <ScenarioComparisonPanel
              scenarios={comparisonScenarios}
              activeWeeklyHours={weeklyHours}
              onAddScenario={handleAddScenario}
              onRemoveScenario={handleRemoveScenario}
              onApplyScenarioHours={(hours) =>
                setWeeklyHours(clampWeeklyHours(hours))
              }
              onResetScenarios={() =>
                setScenarioHoursList([...SCENARIO_PRESET_HOURS])
              }
            />
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <SlidersHorizontal
                className="mb-3 h-8 w-8 text-text-muted"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-navy-primary">
                Select Two Distinct Careers to Run Simulation
              </p>
              <p className="mt-1 max-w-md text-sm text-text-secondary">
                Choose a current career and a different target career above to
                compute readiness scores, learning timelines, and scenario
                comparisons.
              </p>
            </CardContent>
          </Card>
        )}

        {/* 6. Saved Simulations */}
        <SavedSimulationsPanel
          savedSimulations={savedSimulations}
          corruptedStorageRecovered={corruptedRecovered}
          canSaveCurrent={Boolean(simulationResult)}
          defaultSimulationName={
            fromCareer && toCareer
              ? `${fromCareer.title} → ${toCareer.title}`
              : "Career Transition"
          }
          onSaveSimulation={handleSaveSimulation}
          onOpenSimulation={handleOpenSimulation}
          onDeleteSimulation={handleDeleteSimulation}
        />
    </div>
  );
}
