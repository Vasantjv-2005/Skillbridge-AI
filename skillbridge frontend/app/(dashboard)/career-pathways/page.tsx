"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DEMO_CAREERS } from "@/features/careers/demo-data";
import { APP_ROUTES } from "@/constants/routes";
import { generateCareerPathway } from "@/features/career-pathways/calculation-utils";
import PathwayGraph from "@/features/career-pathways/PathwayGraph";
import type { Career } from "@/types/career";
import type { DemoSkill } from "@/types/common";

export default function CareerPathwaysPage() {
  const [userSkills, setUserSkills] = React.useState<DemoSkill[]>([
    { name: "JavaScript", category: "technical", proficiency: "expert" },
    { name: "React", category: "frontend development", proficiency: "expert" },
    { name: "TypeScript", category: "technical", proficiency: "intermediate" },
    { name: "HTML/CSS", category: "frontend development", proficiency: "expert" },
    { name: "SQL", category: "databases", proficiency: "intermediate" },
    { name: "Git", category: "tools", proficiency: "intermediate" },
    { name: "Problem-solving", category: "soft", proficiency: "expert" },
    { name: "Communication", category: "soft", proficiency: "intermediate" },
  ]);

  const [allCareers] = React.useState<Career[]>(DEMO_CAREERS);
  const [fromCareer, setFromCareer] = React.useState<Career | null>(null);
  const [fromCareerId, setFromCareerId] = React.useState<string>("");
  const [toCareer, setToCareer] = React.useState<Career | null>(null);
  const [toCareerId, setToCareerId] = React.useState<string>("");
  const [searchQuery] = React.useState("");
  const [showSkillForm, setShowSkillForm] = React.useState(false);
  const [newSkillName, setNewSkillName] = React.useState("");
  const [newSkillCategory, setNewSkillCategory] = React.useState<
    | "technical"
    | "frontend development"
    | "backend development"
    | "databases"
    | "cloud & devops"
    | "data & analytics"
    | "soft skills"
    | "tools"
  >("technical");
  const [newSkillProficiency, setNewSkillProficiency] = React.useState<
    "beginner" | "intermediate" | "advanced" | "expert"
  >("beginner");

  const router = useRouter();

  const handleAnalyzeSkillGap = () => {
    if (toCareerId) {
      router.push(
        `/skill-gap?targetCareerId=${encodeURIComponent(toCareerId)}`
      );
    }
  };

  const handleSimulateTransition = () => {
    if (fromCareerId && toCareerId) {
      router.push(
        `${APP_ROUTES.careerSimulator}?fromCareerId=${encodeURIComponent(fromCareerId)}&toCareerId=${encodeURIComponent(toCareerId)}`
      );
    }
  };

  const handleOpenLearningRoadmap = () => {
    if (fromCareerId && toCareerId) {
      router.push(
        `${APP_ROUTES.learningRoadmap}?fromCareerId=${encodeURIComponent(fromCareerId)}&toCareerId=${encodeURIComponent(toCareerId)}`
      );
    }
  };

  // Filter careers based on search
  const filteredCareers = React.useMemo(() => {
    const searchLower = searchQuery.toLowerCase();
    return allCareers.filter(
      (career) =>
        career.title.toLowerCase().includes(searchLower) ||
        career.summary.toLowerCase().includes(searchLower)
    );
  }, [allCareers, searchQuery]);

  const targetCareerTitle = toCareerId
    ? filteredCareers.find((c) => c.id === toCareerId)?.title || "Target Career"
    : "Target Career";

  // Generate pathway when careers change
  const pathway = React.useMemo(() => {
    if (fromCareer && toCareer && fromCareer.id !== toCareer.id) {
      return generateCareerPathway(fromCareer.id, toCareer.id);
    }
    return null;
  }, [fromCareer, toCareer]);

  // Add skill handler
  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;

    const lowerCaseName = newSkillName.trim().toLowerCase();

    // Prevent duplicates
    if (userSkills.some((s) => s.name.toLowerCase() === lowerCaseName)) {
      return;
    }

    const categories = [
      "technical",
      "frontend development",
      "backend development",
      "databases",
      "cloud & devops",
      "data & analytics",
      "soft skills",
      "tools",
    ];

    const category = categories.includes(newSkillCategory)
      ? newSkillCategory
      : "technical";

    setUserSkills((prev) => [
      ...prev,
      {
        name: newSkillName.trim(),
        category,
        proficiency: newSkillProficiency,
      },
    ]);

    setNewSkillName("");
    setShowSkillForm(false);
  };

  const handleFromCareerChange = (value: string) => {
    if (value === "all") {
      setFromCareer(null);
      setFromCareerId("");
      return;
    }

    const career = filteredCareers.find((c: Career) => c.id === value);
    if (career) {
      setFromCareer(career);
      setFromCareerId(career.id);
      if (toCareerId === career.id) {
        setToCareer(null);
        setToCareerId("");
      }
    }
  };

  const handleToCareerChange = (value: string) => {
    if (value === "all") {
      setToCareer(null);
      setToCareerId("");
      return;
    }

    const career = filteredCareers.find((c: Career) => c.id === value);
    if (career && career.id !== fromCareerId) {
      setToCareer(career);
      setToCareerId(career.id);
    }
  };

  // Clear selection
  const handleClearSelection = () => {
    setFromCareer(null);
    setToCareer(null);
    setFromCareerId("");
    setToCareerId("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
          Career Pathway Explorer
        </h1>
        <p className="text-text-secondary sm:text-base mt-1.5">
          Visualize career transitions, identify intermediate roles, and plan
          your professional progression.
        </p>
      </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <h2 className="text-lg font-semibold text-navy-primary">
                Select Starting Career
              </h2>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary mb-4">
                Choose your current or starting career to explore transition
                routes.
              </p>

              <Select onValueChange={handleFromCareerChange} value={fromCareerId}>
                <SelectTrigger aria-label="Starting career">
                  <SelectValue placeholder="Select a starting career..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Careers</SelectItem>
                  {filteredCareers.map((career: Career) => (
                    <SelectItem key={career.id} value={career.id}>
                      {career.title} - {career.domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <h2 className="text-lg font-semibold text-navy-primary">
                Select Target Career
              </h2>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary mb-4">
                Choose a desired target career. Cannot be the same as the
                starting career.
              </p>

              <Select onValueChange={handleToCareerChange} value={toCareerId}>
                <SelectTrigger aria-label="Target career">
                  <SelectValue placeholder="Select a target career..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Careers</SelectItem>
                  {filteredCareers.map((career: Career) => {
                    if (fromCareerId && career.id === fromCareerId) {
                      return null;
                    }
                    return (
                      <SelectItem key={career.id} value={career.id}>
                        {career.title} - {career.domain}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {fromCareer && toCareer && (
          <Card>
            <CardHeader className="pb-3">
              <h2 className="text-lg font-semibold text-navy-primary">
                Pathway Summary
              </h2>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-text-secondary">Starting Career</p>
                  <p className="text-sm font-medium text-navy-primary">
                    {fromCareer.title}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Target Career</p>
                  <p className="text-sm font-medium text-navy-primary">
                    {toCareer.title}
                  </p>
                </div>
              </div>

              {pathway && (
                <div className="mt-4 pt-4 border-t border-border grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-text-secondary">
                      Transition Complexity
                    </p>
                    <p className="text-sm font-medium text-navy-primary capitalize">
                      {pathway.summary.estimatedComplexity.trim()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Steps</p>
                    <p className="text-sm font-medium text-navy-primary">
                      {pathway.summary.totalSteps}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">
                      Estimated Transition
                    </p>
                    <p className="text-sm font-medium text-navy-primary">
                      {pathway.summary.totalTransitionMonths} months
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {fromCareer && toCareer && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="sm"
              variant="navy"
              onClick={handleAnalyzeSkillGap}
              className="flex-1"
            >
              Analyze Skill Gap for {targetCareerTitle}
            </Button>
            <Button
              size="sm"
              variant="teal"
              onClick={handleSimulateTransition}
              className="flex-1"
            >
              Simulate This Transition
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleOpenLearningRoadmap}
              className="flex-1"
            >
              Learning Roadmap
            </Button>
          </div>
        )}

        {showSkillForm && (
          <Card>
            <CardHeader className="pb-3">
              <h3 className="text-sm font-medium text-navy-primary">
                Add New Skill
              </h3>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e: React.FormEvent) => {
                  e.preventDefault();
                  handleAddSkill();
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="block text-sm text-text-secondary mb-1">
                      Skill Name
                    </label>
                    <Input
                      placeholder="e.g., Python, Docker"
                      value={newSkillName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNewSkillName(e.target.value)
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-text-secondary mb-1">
                      Category
                    </label>
                    <Select
                      onValueChange={(value: string) =>
                        setNewSkillCategory(
                          value as
                            | "technical"
                            | "frontend development"
                            | "backend development"
                            | "databases"
                            | "cloud & devops"
                            | "data & analytics"
                            | "soft skills"
                            | "tools"
                        )
                      }
                      value={newSkillCategory}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="frontend development">
                          Frontend Development
                        </SelectItem>
                        <SelectItem value="backend development">
                          Backend Development
                        </SelectItem>
                        <SelectItem value="databases">Databases</SelectItem>
                        <SelectItem value="cloud & devops">
                          Cloud & DevOps
                        </SelectItem>
                        <SelectItem value="data & analytics">
                          Data & Analytics
                        </SelectItem>
                        <SelectItem value="soft skills">Soft Skills</SelectItem>
                        <SelectItem value="tools">Tools</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="w-full text-sm text-text-secondary">
                    Proficiency Level
                  </span>
                  {(
                    ["beginner", "intermediate", "advanced", "expert"] as const
                  ).map((level) => (
                    <Button
                      key={level}
                      type="button"
                      size="sm"
                      variant={
                        newSkillProficiency === level ? "default" : "outline"
                      }
                      onClick={() => setNewSkillProficiency(level)}
                      className="capitalize"
                    >
                      {level}
                    </Button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowSkillForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Add Skill</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {fromCareer && toCareer && pathway && (
          <Card>
            <CardHeader className="pb-3">
              <h2 className="text-lg font-semibold text-navy-primary">
                Career Pathway Graph
              </h2>
            </CardHeader>
            <CardContent>
              <PathwayGraph
                fromCareerId={fromCareerId}
                toCareerId={toCareerId}
              />
            </CardContent>
          </Card>
        )}

        {(fromCareer || toCareer) && (
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Button
              size="sm"
              variant="outline"
              onClick={handleClearSelection}
            >
              Clear Selection
            </Button>
          </div>
        )}
    </div>
  );
}
