"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Eye,
  GitCompareArrows,
  Map,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APP_ROUTES } from "@/constants/routes";
import {
  DEMO_CAREERS,
  DEMO_CAREER_CATEGORIES,
  DEMO_EXPERIENCE_LEVELS,
} from "@/features/careers/demo-data";
import {
  getSavedCareersServerSnapshot,
  getSavedCareersSnapshot,
  subscribeSavedCareers,
  toggleSavedCareerId,
} from "@/lib/saved-careers-storage";
import type { Career } from "@/types/career";

function CareerCard({
  career,
  isSaved,
  isCompared,
  onToggleSave,
  onViewDetails,
  onToggleComparison,
  onSimulateTransition,
  onBuildRoadmap,
}: {
  career: Career;
  isSaved: boolean;
  isCompared: boolean;
  onToggleSave: (careerId: string) => void;
  onViewDetails: (careerId: string) => void;
  onToggleComparison: (careerId: string) => void;
  onSimulateTransition: (careerId: string) => void;
  onBuildRoadmap: (careerId: string) => void;
}) {
  const expMin = career.typicalExperienceYears?.min ?? 0;
  const expMax = career.typicalExperienceYears?.max;

  return (
    <Card interactive className="flex h-full flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <Badge variant="secondary" size="sm">
              {career.domain}
            </Badge>
            <Badge variant="outline" size="sm" className="capitalize">
              {career.demandOutlook} demand
            </Badge>
          </div>
          <CardTitle className="mt-2 line-clamp-1 text-base font-semibold text-navy-primary">
            {career.title}
          </CardTitle>
          <p className="text-xs leading-relaxed text-text-secondary line-clamp-2">
            {career.summary}
          </p>
        </CardHeader>

        <CardContent className="space-y-3 pb-4">
          <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-background/60 p-2.5 text-xs">
            <div>
              <p className="text-[11px] text-text-muted">Experience</p>
              <p className="font-semibold text-navy-primary">
                {expMin}
                {expMax ? `–${expMax} yrs` : "+ yrs"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-text-muted">Required Skills</p>
              <p className="font-semibold text-navy-primary">
                {career.requiredSkills.length} skills
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {career.requiredSkills.slice(0, 3).map((skill) => (
              <Badge key={skill.skillId} variant="outline" size="sm">
                {skill.skillName}
              </Badge>
            ))}
            {career.requiredSkills.length > 3 ? (
              <Badge variant="outline" size="sm">
                +{career.requiredSkills.length - 3} more
              </Badge>
            ) : null}
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`View details for ${career.title}`}
          title="View details"
          onClick={() => onViewDetails(career.id)}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant={isSaved ? "secondary" : "ghost"}
          aria-label={
            isSaved
              ? `Remove ${career.title} from saved careers`
              : `Save ${career.title}`
          }
          title={isSaved ? "Saved" : "Save career"}
          onClick={() => onToggleSave(career.id)}
        >
          {isSaved ? (
            <BookmarkCheck
              className="h-4 w-4 text-blue-primary"
              aria-hidden="true"
            />
          ) : (
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant={isCompared ? "secondary" : "ghost"}
          aria-label={`Compare ${career.title}`}
          title={isCompared ? "Selected for comparison" : "Compare career"}
          onClick={() => onToggleComparison(career.id)}
        >
          <GitCompareArrows
            className={
              isCompared ? "h-4 w-4 text-blue-primary" : "h-4 w-4"
            }
            aria-hidden="true"
          />
        </Button>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onSimulateTransition(career.id)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Simulate
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onBuildRoadmap(career.id)}
          >
            <Map className="h-3.5 w-3.5" aria-hidden="true" />
            Roadmap
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export function CareersClient() {
  const router = useRouter();
  const savedCareerIds = React.useSyncExternalStore(
    subscribeSavedCareers,
    getSavedCareersSnapshot,
    getSavedCareersServerSnapshot
  );

  const [comparisonCareerIds, setComparisonCareerIds] = React.useState<
    Set<string>
  >(new Set());
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [selectedExperience, setSelectedExperience] =
    React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<
    "default" | "title-asc" | "exp-asc" | "exp-desc"
  >("default");

  const filteredCareersMemo = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = DEMO_CAREERS.filter((career) => {
      if (
        query &&
        !career.title.toLowerCase().includes(query) &&
        !career.summary.toLowerCase().includes(query) &&
        !career.domain.toLowerCase().includes(query) &&
        !career.requiredSkills.some((s) =>
          s.skillName.toLowerCase().includes(query)
        )
      ) {
        return false;
      }

      if (selectedCategory !== "all" && career.domain !== selectedCategory) {
        return false;
      }

      const expYears = career.typicalExperienceYears?.min;
      const expYearsNum = expYears !== undefined ? Number(expYears) : NaN;
      if (
        selectedExperience === "entry" &&
        (Number.isNaN(expYearsNum) || expYearsNum > 2)
      ) {
        return false;
      }
      if (
        selectedExperience === "mid" &&
        (Number.isNaN(expYearsNum) || expYearsNum < 2 || expYearsNum > 5)
      ) {
        return false;
      }
      if (
        selectedExperience === "senior" &&
        (Number.isNaN(expYearsNum) || expYearsNum < 5)
      ) {
        return false;
      }

      return true;
    });

    if (sortBy === "title-asc") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "exp-asc") {
      return [...filtered].sort(
        (a, b) =>
          (a.typicalExperienceYears?.min ?? 0) -
          (b.typicalExperienceYears?.min ?? 0)
      );
    }
    if (sortBy === "exp-desc") {
      return [...filtered].sort(
        (a, b) =>
          (b.typicalExperienceYears?.min ?? 0) -
          (a.typicalExperienceYears?.min ?? 0)
      );
    }

    return filtered;
  }, [searchQuery, selectedCategory, selectedExperience, sortBy]);

  const toggleComparison = (careerId: string) => {
    setComparisonCareerIds((prev) => {
      const next = new Set(prev);
      if (next.has(careerId)) {
        next.delete(careerId);
      } else if (next.size >= 3) {
        const first = next.values().next().value;
        if (first !== undefined) {
          next.delete(first);
        }
        next.add(careerId);
      } else {
        next.add(careerId);
      }
      return next;
    });
  };

  const comparisonCareerList = DEMO_CAREERS.filter((c) =>
    comparisonCareerIds.has(c.id)
  );

  const getCommonSkills = (careerA: Career, careerB: Career) => {
    const skillsA = new Set(careerA.requiredSkills.map((s) => s.skillName));
    const skillsB = new Set(careerB.requiredSkills.map((s) => s.skillName));
    return [...skillsA].filter((x) => skillsB.has(x));
  };

  const getUniqueSkills = (career: Career, otherCareers: Career[]) => {
    const ownSkills = new Set(career.requiredSkills.map((s) => s.skillName));
    const otherSkills = new Set<string>();
    otherCareers.forEach((c) => {
      c.requiredSkills.forEach((s) => otherSkills.add(s.skillName));
    });
    return [...ownSkills].filter((x) => !otherSkills.has(x));
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedExperience !== "all" ||
    sortBy !== "default";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
              Explore Careers
            </h1>
            <Badge variant="secondary">{DEMO_CAREERS.length} Demo Roles</Badge>
          </div>
          <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
            Browse career options, compare skill requirements, save targets, and
            jump into simulations or roadmaps.
          </p>
        </div>

        <Badge variant="outline" className="self-start">
          {savedCareerIds.length} saved
        </Badge>
      </div>

      {/* Search & Filter Controls */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold text-navy-primary">
              Search & Filters
            </CardTitle>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSelectedExperience("all");
                  setSortBy("default");
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Filters
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField id="career-search" label="Search roles or skills">
            <SearchInput
              id="career-search"
              placeholder="e.g., Data Scientist, Python, React"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              autoComplete="off"
            />
          </FormField>

          <FormField id="career-category-filter" label="Career Domain">
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger id="career-category-filter">
                <SelectValue placeholder="All domains" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Domains</SelectItem>
                {DEMO_CAREER_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="career-exp-filter" label="Experience Level">
            <Select
              value={selectedExperience}
              onValueChange={setSelectedExperience}
            >
              <SelectTrigger id="career-exp-filter">
                <SelectValue placeholder="All experience levels" />
              </SelectTrigger>
              <SelectContent>
                {DEMO_EXPERIENCE_LEVELS.map((exp) => (
                  <SelectItem key={exp.value} value={exp.value}>
                    {exp.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="career-sort-by" label="Sort Order">
            <Select
              value={sortBy}
              onValueChange={(value) =>
                setSortBy(
                  value as "default" | "title-asc" | "exp-asc" | "exp-desc"
                )
              }
            >
              <SelectTrigger id="career-sort-by">
                <SelectValue placeholder="Sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Recommended Order</SelectItem>
                <SelectItem value="title-asc">Title (A–Z)</SelectItem>
                <SelectItem value="exp-asc">Experience (Low–High)</SelectItem>
                <SelectItem value="exp-desc">Experience (High–Low)</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </CardContent>
      </Card>

      {/* Results Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>
            Showing {filteredCareersMemo.length} of {DEMO_CAREERS.length}{" "}
            careers
          </span>
          <span>Click compare icon on up to 3 careers to compare skills</span>
        </div>

        {filteredCareersMemo.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="font-semibold text-navy-primary">
                No careers match your filters
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                Try clearing your search or selecting a broader experience
                level.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSelectedExperience("all");
                  setSortBy("default");
                }}
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCareersMemo.map((career) => (
              <CareerCard
                key={career.id}
                career={career}
                isSaved={savedCareerIds.includes(career.id)}
                isCompared={comparisonCareerIds.has(career.id)}
                onToggleSave={toggleSavedCareerId}
                onViewDetails={(id) =>
                  router.push(`${APP_ROUTES.careers}/${id}`)
                }
                onToggleComparison={toggleComparison}
                onSimulateTransition={(id) =>
                  router.push(
                    `${APP_ROUTES.careerSimulator}?targetCareerId=${encodeURIComponent(id)}`
                  )
                }
                onBuildRoadmap={(id) =>
                  router.push(
                    `${APP_ROUTES.learningRoadmap}?targetCareerId=${encodeURIComponent(id)}`
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Comparison Section */}
      {comparisonCareerIds.size > 0 ? (
        <Card className="border-blue-light">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold text-navy-primary">
                Career Comparison ({comparisonCareerIds.size}/3)
              </CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setComparisonCareerIds(new Set())}
              >
                Clear Comparison
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {comparisonCareerList.map((career) => (
                <div
                  key={career.id}
                  className="rounded-lg border border-border bg-background/60 p-4 space-y-2"
                >
                  <h3 className="font-semibold text-navy-primary">
                    {career.title}
                  </h3>
                  <p className="text-xs text-blue-primary">{career.domain}</p>
                  <p className="text-xs text-text-secondary">
                    Experience: {career.typicalExperienceYears?.min ?? 0}–
                    {career.typicalExperienceYears?.max ?? 5}+ years
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {career.requiredSkills.map((s) => (
                      <Badge key={s.skillId} variant="outline" size="sm">
                        {s.skillName}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {comparisonCareerList.length >= 2 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-blue-light bg-blue-soft/50 p-4">
                  <h4 className="text-sm font-semibold text-navy-primary mb-1.5">
                    Shared Skills (First Two Selected)
                  </h4>
                  <p className="text-xs text-text-secondary">
                    {getCommonSkills(
                      comparisonCareerList[0]!,
                      comparisonCareerList[1]!
                    ).join(", ") || "No direct overlap between first two roles"}
                  </p>
                </div>

                <div className="rounded-lg border border-teal-border bg-teal-soft/50 p-4 space-y-1.5">
                  <h4 className="text-sm font-semibold text-navy-primary">
                    Unique Skills per Role
                  </h4>
                  {comparisonCareerList.map((career) => (
                    <p
                      key={career.id}
                      className="text-xs text-text-secondary"
                    >
                      <strong className="text-navy-primary">
                        {career.title}:
                      </strong>{" "}
                      {getUniqueSkills(
                        career,
                        comparisonCareerList.filter((c) => c.id !== career.id)
                      ).join(", ") || "None"}
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
