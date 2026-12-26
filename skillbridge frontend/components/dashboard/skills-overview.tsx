import * as React from "react";
import { Sparkles, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Skill {
  name: string;
  category: string;
  proficiency: string;
}

interface SkillsOverviewProps {
  userSkills: Skill[];
  onManageSkills?: () => void;
  className?: string;
}

/**
 * Skills overview displaying user-provided skills with badges.
 */
export function SkillsOverview({
  userSkills,
  onManageSkills,
  className,
}: SkillsOverviewProps) {
  const totalCount = userSkills.length;

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            Skills Overview
          </CardTitle>
          <p className="type-caption text-text-secondary">
            {totalCount} skill{s(totalCount)} total
          </p>
        </div>
        {onManageSkills ? (
          <Button type="button" variant="outline" size="sm" onClick={onManageSkills}>
            Manage Skills
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-4">
        {userSkills.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted" aria-hidden="true" />
            <h3 className="type-body-sm font-medium text-text-secondary">No skills added yet</h3>
            <p className="type-caption text-text-muted">Add your first skill to get started.</p>
            {onManageSkills ? (
              <button
                onClick={onManageSkills}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-primary-foreground rounded-md hover:bg-primary/90"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                Manage Skills
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {userSkills.map((skill) => (
              <div
                key={skill.name}
                className={cn(
                  "flex flex-col items-center gap-1.5 px-3 py-2 rounded-md border border-border bg-surface-main text-center",
                  "transition-colors hover:bg-blue-soft hover:text-primary"
                )}
              >
                <span className="text-[0.875rem] font-medium text-navy-primary">{skill.name}</span>
                <span className="type-caption text-text-secondary">{skill.category}</span>
                <span className="type-xs font-semibold bg-blue-soft text-primary rounded px-2 py-0.5">
                  {skill.proficiency}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function s(count: number) {
  return count !== 1 ? "s" : "";
}