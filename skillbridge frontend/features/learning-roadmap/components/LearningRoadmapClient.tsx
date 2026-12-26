"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Map, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DEFAULT_SCHEDULE_CONFIG,
  getDefaultRoadmapUserSkills,
  ROADMAP_CAREERS,
} from "../demo-data";
import {
  calculateRoadmapProgress,
  generateWeeklySchedule,
} from "../calculation-utils";
import { generateLearningRoadmap } from "../roadmap-generator";
import {
  deleteSavedRoadmapRecord,
  getRoadmapPairKey,
  getRoadmapStorageServerSnapshot,
  getRoadmapStorageSnapshot,
  resetPairProgressInStorage,
  saveRoadmapRecord,
  setPairTaskStatusesInStorage,
  subscribeRoadmapStorage,
  updateTaskStatusInStorage,
} from "../storage-utils";
import type {
  LearningScheduleConfig,
  RoadmapTaskStatus,
  SavedRoadmapRecord,
} from "../types";
import { RoadmapCareerSelector } from "./RoadmapCareerSelector";
import { MinimumAdditionalSkillsPanel } from "./MinimumAdditionalSkillsPanel";
import { RoadmapSummaryDashboard } from "./RoadmapSummaryDashboard";
import { RoadmapPhasesTracker } from "./RoadmapPhasesTracker";
import { LearningSchedulePanel } from "./LearningSchedulePanel";
import { PracticalProjectsPanel } from "./PracticalProjectsPanel";
import { SavedRoadmapsPanel } from "./SavedRoadmapsPanel";

export function LearningRoadmapClient() {
  const searchParams = useSearchParams();

  const initialCareerPair = React.useMemo(() => {
    const queryFrom = searchParams.get("fromCareerId");
    const queryTo =
      searchParams.get("toCareerId") ?? searchParams.get("targetCareerId");

    const validFrom = ROADMAP_CAREERS.find((c) => c.id === queryFrom);
    const validTo = ROADMAP_CAREERS.find((c) => c.id === queryTo);

    if (validFrom && validTo && validFrom.id !== validTo.id) {
      return { fromId: validFrom.id, toId: validTo.id };
    }
    if (validTo) {
      const fallbackFrom =
        ROADMAP_CAREERS.find((c) => c.id !== validTo.id)?.id ?? "1";
      return { fromId: fallbackFrom, toId: validTo.id };
    }
    if (validFrom) {
      const fallbackTo =
        ROADMAP_CAREERS.find((c) => c.id !== validFrom.id)?.id ?? "4";
      return { fromId: validFrom.id, toId: fallbackTo };
    }

    return {
      fromId: ROADMAP_CAREERS[0]?.id ?? "1",
      toId: ROADMAP_CAREERS[3]?.id ?? ROADMAP_CAREERS[1]?.id ?? "2",
    };
  }, [searchParams]);

  const [fromCareerId, setFromCareerId] = React.useState<string>(
    initialCareerPair.fromId
  );
  const [toCareerId, setToCareerId] = React.useState<string>(
    initialCareerPair.toId
  );
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [userSkills] = React.useState(() => getDefaultRoadmapUserSkills());
  const [scheduleConfig, setScheduleConfig] =
    React.useState<LearningScheduleConfig>(() => ({
      ...DEFAULT_SCHEDULE_CONFIG,
    }));

  const storageSnapshot = React.useSyncExternalStore(
    subscribeRoadmapStorage,
    getRoadmapStorageSnapshot,
    getRoadmapStorageServerSnapshot
  );

  const fromCareer = React.useMemo(
    () => ROADMAP_CAREERS.find((c) => c.id === fromCareerId) ?? null,
    [fromCareerId]
  );

  const toCareer = React.useMemo(
    () => ROADMAP_CAREERS.find((c) => c.id === toCareerId) ?? null,
    [toCareerId]
  );

  const roadmap = React.useMemo(() => {
    if (!fromCareer || !toCareer || fromCareer.id === toCareer.id) {
      return null;
    }
    return generateLearningRoadmap(fromCareer, toCareer, userSkills);
  }, [fromCareer, toCareer, userSkills]);

  const pairKey = React.useMemo(
    () => getRoadmapPairKey(fromCareerId, toCareerId),
    [fromCareerId, toCareerId]
  );

  const taskStatuses = React.useMemo(
    () => storageSnapshot.progressByPair[pairKey] ?? {},
    [storageSnapshot.progressByPair, pairKey]
  );

  const progressSummary = React.useMemo(() => {
    if (!roadmap) {
      return {
        totalTasks: 0,
        notStartedCount: 0,
        inProgressCount: 0,
        completedCount: 0,
        overallProgressPercentage: 0,
        completedPhasesCount: 0,
        totalPhasesCount: 0,
        phaseProgress: [],
        nextRecommendedTask: null,
      };
    }
    return calculateRoadmapProgress(roadmap.phases, taskStatuses);
  }, [roadmap, taskStatuses]);

  const weeklySchedule = React.useMemo(() => {
    if (!roadmap) return [];
    return generateWeeklySchedule(roadmap.phases, scheduleConfig);
  }, [roadmap, scheduleConfig]);

  const handleFromCareerChange = (nextId: string) => {
    if (nextId === toCareerId) {
      setValidationError(
        "Current career and target career must be different roles."
      );
      return;
    }
    setValidationError(null);
    setFromCareerId(nextId);
  };

  const handleToCareerChange = (nextId: string) => {
    if (nextId === fromCareerId) {
      setValidationError(
        "Target career must be different from your current career."
      );
      return;
    }
    setValidationError(null);
    setToCareerId(nextId);
  };

  const handleSwapCareers = () => {
    if (!fromCareerId || !toCareerId || fromCareerId === toCareerId) return;
    setValidationError(null);
    setFromCareerId(toCareerId);
    setToCareerId(fromCareerId);
  };

  const handleResetDefaults = () => {
    setValidationError(null);
    setFromCareerId(ROADMAP_CAREERS[0]?.id ?? "1");
    setToCareerId(ROADMAP_CAREERS[3]?.id ?? "2");
    setScheduleConfig({ ...DEFAULT_SCHEDULE_CONFIG });
  };

  const handleUpdateTaskStatus = (
    taskId: string,
    status: RoadmapTaskStatus
  ) => {
    updateTaskStatusInStorage(pairKey, taskId, status);
  };

  const handleResetProgress = () => {
    resetPairProgressInStorage(pairKey);
  };

  const handleSaveRoadmap = (customName: string) => {
    if (!roadmap) {
      return {
        saved: false,
        duplicateFound: false,
        updatedExisting: false,
        reason: "Select two distinct careers before saving.",
      };
    }

    const record: SavedRoadmapRecord = {
      id: `roadmap-saved-${Date.now()}`,
      name: customName,
      savedAt: new Date().toISOString(),
      fromCareerId: roadmap.fromCareer.id,
      fromCareerTitle: roadmap.fromCareer.title,
      toCareerId: roadmap.toCareer.id,
      toCareerTitle: roadmap.toCareer.title,
      scheduleConfig: { ...scheduleConfig },
      taskStatuses: { ...taskStatuses },
      minimumAdditionalCount: roadmap.summary.minimumAdditionalCount,
      criticalRemainingCount: roadmap.summary.criticalSkillsRemaining,
      totalEstimatedHours: roadmap.totalEstimatedHours,
      overallProgressPercentage: progressSummary.overallProgressPercentage,
    };

    return saveRoadmapRecord(record);
  };

  const handleOpenRoadmap = (record: SavedRoadmapRecord) => {
    const validFrom = ROADMAP_CAREERS.some(
      (c) => c.id === record.fromCareerId
    );
    const validTo = ROADMAP_CAREERS.some((c) => c.id === record.toCareerId);
    if (!validFrom || !validTo || record.fromCareerId === record.toCareerId) {
      setValidationError(
        "The saved roadmap references a career pair that is no longer available."
      );
      return;
    }

    setValidationError(null);
    setFromCareerId(record.fromCareerId);
    setToCareerId(record.toCareerId);
    setScheduleConfig({ ...record.scheduleConfig });
    setPairTaskStatusesInStorage(
      getRoadmapPairKey(record.fromCareerId, record.toCareerId),
      record.taskStatuses
    );
  };

  const handleDeleteRoadmap = (id: string) => {
    deleteSavedRoadmapRecord(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-navy-primary sm:text-4xl">
                Minimum Additional Skills & Learning Roadmap
              </h1>
              <Badge variant="secondary">Frontend Demo Model</Badge>
            </div>
            <p className="mt-2 max-w-3xl text-sm text-text-secondary sm:text-base">
              Identify the minimum additional skills needed for your target
              career, follow a phased learning plan, configure your weekly study
              schedule, and track progress locally.
            </p>
          </div>
          <Button
            type="button"
            variant="navy"
            size="sm"
            onClick={() => setValidationError(null)}
            className="self-start"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Recalculate
          </Button>
        </div>

        <RoadmapCareerSelector
          careers={ROADMAP_CAREERS}
          fromCareerId={fromCareerId}
          toCareerId={toCareerId}
          fromCareer={fromCareer}
          toCareer={toCareer}
          validationError={validationError}
          onFromCareerChange={handleFromCareerChange}
          onToCareerChange={handleToCareerChange}
          onSwapCareers={handleSwapCareers}
          onResetDefaults={handleResetDefaults}
        />

        {roadmap ? (
          <>
            <RoadmapSummaryDashboard
              roadmap={roadmap}
              progress={progressSummary}
              weeklyHours={scheduleConfig.weeklyHours}
              totalWeeks={weeklySchedule.length}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />

            <MinimumAdditionalSkillsPanel
              targetCareerTitle={roadmap.toCareer.title}
              currentSkillComparisons={roadmap.currentSkillComparisons}
              groupedAdditionalSkills={roadmap.groupedAdditionalSkills}
              transferableSkills={roadmap.transferableSkills}
              summary={roadmap.summary}
            />

            <RoadmapPhasesTracker
              phases={roadmap.phases}
              taskStatuses={taskStatuses}
              progress={progressSummary}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onResetProgress={handleResetProgress}
            />

            <LearningSchedulePanel
              config={scheduleConfig}
              schedule={weeklySchedule}
              onConfigChange={setScheduleConfig}
            />

            <PracticalProjectsPanel projects={roadmap.projects} />
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Map
                className="mb-3 h-8 w-8 text-text-muted"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-navy-primary">
                Select Two Different Careers to Build Your Roadmap
              </p>
              <p className="mt-1 max-w-md text-sm text-text-secondary">
                Choose a current career and a different target role above to
                compute minimum additional skills and a weekly learning plan.
              </p>
            </CardContent>
          </Card>
        )}

        <SavedRoadmapsPanel
          savedRoadmaps={storageSnapshot.savedRoadmaps}
          corruptedRecovered={storageSnapshot.corruptedRecovered}
          canSaveCurrent={Boolean(roadmap)}
          defaultRoadmapName={
            roadmap
              ? `${roadmap.fromCareer.title} → ${roadmap.toCareer.title} Roadmap`
              : "Learning Roadmap"
          }
          onSaveRoadmap={handleSaveRoadmap}
          onOpenRoadmap={handleOpenRoadmap}
          onDeleteRoadmap={handleDeleteRoadmap}
        />
    </div>
  );
}
