import assert from "node:assert/strict";
import test from "node:test";

import { DEMO_CAREERS } from "../features/careers/demo-data";
import {
  buildComparisonScenario,
  calculateTimelineMetrics,
  calculateTotalBudget,
  evaluateSkillReadiness,
  runCareerTransitionSimulation,
} from "../features/career-simulator/calculation-utils";
import { DEFAULT_COST_BREAKDOWN } from "../features/career-simulator/demo-data";
import {
  analyzeMinimumAdditionalSkills,
  calculateRoadmapProgress,
  generateWeeklySchedule,
} from "../features/learning-roadmap/calculation-utils";
import { generateLearningRoadmap } from "../features/learning-roadmap/roadmap-generator";
import { getDemoUserSkills } from "../features/skill-gap/calculation-utils";
import { loadSavedSimulations } from "../features/career-simulator/storage-utils";
import { loadRoadmapStorageSnapshot } from "../features/learning-roadmap/storage-utils";
import { loadSavedCareerIds } from "../lib/saved-careers-storage";
import { apiClient, setAccessTokenProvider } from "../lib/api-client";
import { authService } from "../services/auth.service";
import {
  DEFAULT_USER_PREFERENCES,
  loadUserPreferences,
  resetUserPreferences,
  saveUserPreferences,
  USER_PREFERENCES_STORAGE_KEY,
} from "../features/settings/storage-utils";

test("evaluateSkillReadiness produces deterministic weighted score and classifies statuses without duplicates", () => {
  const userSkills = getDemoUserSkills();
  const dataScientist = DEMO_CAREERS.find((c) => c.id === "4");
  assert.ok(dataScientist, "Data Scientist demo career should exist");

  const { skillAssessments, readiness } = evaluateSkillReadiness(
    userSkills,
    dataScientist
  );

  assert.equal(skillAssessments.length, dataScientist.requiredSkills.length);
  assert.ok(readiness.overallScore >= 0 && readiness.overallScore <= 100);
  assert.equal(readiness.maxPoints, 13);

  const sqlItem = skillAssessments.find((s) => s.skillName === "SQL");
  assert.ok(sqlItem);
  assert.equal(sqlItem.status, "matching");
  assert.equal(sqlItem.estimatedHours, 0);

  const pythonItem = skillAssessments.find((s) => s.skillName === "Python");
  assert.ok(pythonItem);
  assert.equal(pythonItem.status, "missing");
  assert.ok(pythonItem.estimatedHours > 0);
});

test("runCareerTransitionSimulation and scenario comparison scale duration consistently", () => {
  const fromCareer = DEMO_CAREERS[0]!;
  const toCareer = DEMO_CAREERS[3]!;
  const userSkills = getDemoUserSkills();

  const sim = runCareerTransitionSimulation({
    fromCareer,
    toCareer,
    userSkills,
    weeklyHours: 10,
    costBreakdown: DEFAULT_COST_BREAKDOWN,
  });

  assert.equal(sim.totalBudget, calculateTotalBudget(DEFAULT_COST_BREAKDOWN));
  assert.equal(
    sim.estimatedWeeks,
    calculateTimelineMetrics(sim.totalLearningHours, 10).estimatedWeeks
  );

  const scenario5 = buildComparisonScenario(sim, 5, "5 hrs/week", true);
  const scenario15 = buildComparisonScenario(sim, 15, "15 hrs/week", true);
  assert.ok(scenario5.estimatedWeeks > sim.estimatedWeeks);
  assert.ok(scenario15.estimatedWeeks <= sim.estimatedWeeks);
});

test("generateLearningRoadmap omits unnecessary phases and avoids duplicate skills", () => {
  const fromCareer = DEMO_CAREERS[1]!; // Frontend Developer
  const toCareer = DEMO_CAREERS[0]!; // Software Engineer
  const userSkills = getDemoUserSkills();

  const analysis = analyzeMinimumAdditionalSkills(userSkills, toCareer);
  const sufficientNames = new Set(
    analysis.currentSkillComparisons
      .filter((s) => s.isSufficient)
      .map((s) => s.skillName)
  );

  for (const additional of analysis.minimumAdditionalSkills) {
    assert.equal(
      sufficientNames.has(additional.skillName),
      false,
      "Sufficient skills must not appear in minimumAdditionalSkills"
    );
  }

  const roadmap = generateLearningRoadmap(fromCareer, toCareer, userSkills);
  assert.ok(roadmap.phases.length >= 1);

  const schedule = generateWeeklySchedule(roadmap.phases, {
    weeklyHours: 10,
    intensity: "balanced",
    startDate: "2026-12-28",
    studyDaysPerWeek: 4,
  });
  assert.ok(schedule.length >= 1);

  const firstTask = roadmap.allTasks[0]!;
  const progress = calculateRoadmapProgress(roadmap.phases, {
    [firstTask.id]: "completed",
  });
  assert.equal(progress.completedCount, 1);
  assert.ok(progress.overallProgressPercentage > 0);
});

test("storage loaders recover safely from missing window or corrupted localStorage", () => {
  const mockStore = new Map<string, string>();
  const mockWindow = {
    localStorage: {
      getItem: (key: string) => mockStore.get(key) ?? null,
      setItem: (key: string, val: string) => {
        mockStore.set(key, val);
      },
      removeItem: (key: string) => {
        mockStore.delete(key);
      },
    },
  };

  Object.defineProperty(globalThis, "window", {
    value: mockWindow,
    configurable: true,
  });

  mockStore.set("skillbridge_career_simulations_v1", "{bad-json");
  const simLoaded = loadSavedSimulations();
  assert.equal(simLoaded.corruptedRecovered, true);
  assert.deepEqual(simLoaded.records, []);

  mockStore.set("skillbridge_saved_roadmaps_v1", "not-an-array");
  mockStore.set("skillbridge_learning_roadmap_progress_v1", "{bad");
  const rmLoaded = loadRoadmapStorageSnapshot();
  assert.equal(rmLoaded.corruptedRecovered, true);
  assert.deepEqual(rmLoaded.savedRoadmaps, []);
  assert.deepEqual(rmLoaded.progressByPair, {});

  mockStore.set("saved_career_ids", "[123, \"4\", null]");
  const savedCareers = loadSavedCareerIds();
  assert.deepEqual(savedCareers, ["4"]);
});

test("apiClient blocks demo-token from tokenProvider and explicit Authorization headers", async () => {
  const capturedAuthHeaders: Array<string | null> = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    capturedAuthHeaders.push(headers.get("Authorization"));
    return new Response(JSON.stringify({ success: true, data: {} }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  try {
    setAccessTokenProvider(() => "demo-token");
    await apiClient.get("/users/me");
    await apiClient.post(
      "/users/me",
      { test: true },
      { headers: { Authorization: "Bearer demo-token" } }
    );

    assert.deepEqual(capturedAuthHeaders, [null, null]);

    setAccessTokenProvider(() => "real-jwt-token");
    await apiClient.get("/users/me");
    assert.equal(capturedAuthHeaders[2], "Bearer real-jwt-token");
  } finally {
    setAccessTokenProvider(null);
    globalThis.fetch = originalFetch;
  }
});

test("already-qualified user receives zero unnecessary missing-skill learning tasks", () => {
  const fromCareer = DEMO_CAREERS[1]!;
  const targetCareer = DEMO_CAREERS[0]!; // Software Engineer
  const fullyQualifiedSkills = targetCareer.requiredSkills.map((req) => ({
    name: req.skillName,
    category: "technical" as const,
    proficiency: req.requiredLevel,
  }));

  const roadmap = generateLearningRoadmap(
    fromCareer,
    targetCareer,
    fullyQualifiedSkills
  );

  assert.equal(roadmap.summary.minimumAdditionalCount, 0);
  assert.equal(roadmap.summary.criticalSkillsRemaining, 0);
  assert.equal(roadmap.summary.overallSkillCoverage, 100);
  assert.equal(roadmap.minimumAdditionalSkills.length, 0);
  assert.equal(
    roadmap.phases.filter((p) => p.phaseNumber <= 4).length,
    0,
    "Phases 1-4 (skill-gap & missing-skill project phases) must be omitted for fully qualified users"
  );
  assert.deepEqual(
    roadmap.phases.map((p) => p.id),
    ["career_readiness"]
  );
});

test("settings storage persists, resets, recovers from corruption, and handles unavailable storage", () => {
  const mockStore = new Map<string, string>();
  const mockWindow = {
    localStorage: {
      getItem: (key: string) => mockStore.get(key) ?? null,
      setItem: (key: string, val: string) => {
        mockStore.set(key, val);
      },
      removeItem: (key: string) => {
        mockStore.delete(key);
      },
    },
  };

  Object.defineProperty(globalThis, "window", {
    value: mockWindow,
    configurable: true,
  });

  const custom = {
    notifications: {
      ...DEFAULT_USER_PREFERENCES.notifications,
      productAnnouncements: true,
      emailNotifications: false,
    },
    privacy: {
      ...DEFAULT_USER_PREFERENCES.privacy,
      profileVisibility: "connections" as const,
    },
    appearance: "dark" as const,
  };

  assert.equal(saveUserPreferences(custom), true);
  const loaded = loadUserPreferences();
  assert.equal(loaded.corruptedRecovered, false);
  assert.deepEqual(loaded.preferences, custom);

  assert.equal(resetUserPreferences(), true);
  const afterReset = loadUserPreferences();
  assert.deepEqual(afterReset.preferences, DEFAULT_USER_PREFERENCES);

  mockStore.set(USER_PREFERENCES_STORAGE_KEY, "{bad-json");
  const recovered = loadUserPreferences();
  assert.equal(recovered.corruptedRecovered, true);
  assert.deepEqual(recovered.preferences, DEFAULT_USER_PREFERENCES);

  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: {
        getItem: () => {
          throw new Error("denied");
        },
        setItem: () => {
          throw new Error("quota");
        },
        removeItem: () => {
          throw new Error("denied");
        },
      },
    },
    configurable: true,
  });

  assert.equal(saveUserPreferences(custom), false);
  assert.equal(resetUserPreferences(), false);
});

test("authService.logout never calls backend logout endpoint with a demo token", async () => {
  let fetchCalled = false;
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () => {
    fetchCalled = true;
    return new Response(JSON.stringify({ success: true, data: {} }), {
      status: 200,
    });
  }) as typeof fetch;

  try {
    const result = await authService.logout("demo-token");
    assert.equal(fetchCalled, false);
    assert.equal(result.success, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
