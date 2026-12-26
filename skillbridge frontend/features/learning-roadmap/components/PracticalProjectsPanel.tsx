"use client";

import * as React from "react";
import { FolderGit2, Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PracticalProjectSuggestion } from "../types";

interface PracticalProjectsPanelProps {
  projects: PracticalProjectSuggestion[];
}

export function PracticalProjectsPanel({
  projects,
}: PracticalProjectsPanelProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <FolderGit2
            className="h-4 w-4 text-teal-accent"
            aria-hidden="true"
          />
          <CardTitle className="text-lg font-semibold text-navy-primary">
            5. Practical Project Recommendations
          </CardTitle>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Self-directed practice project ideas aligned with your target skills.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="rounded-lg border border-border bg-background/60 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-navy-primary">
                  {project.title}
                </h3>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" size="sm" className="capitalize">
                    {project.difficulty}
                  </Badge>
                  <Badge variant="secondary" size="sm">
                    ~{project.estimatedHours} hrs
                  </Badge>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-text-secondary">
                <strong className="text-text-primary">Expected outcome:</strong>{" "}
                {project.expectedOutcome}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-text-muted">
                  Skills practiced:
                </span>
                {project.skillsPracticed.map((skill) => (
                  <Badge key={skill} variant="teal" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="flex items-start gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-text-secondary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Project ideas are generic, illustrative practice suggestions — not
            externally verified assessments or employment guarantees.
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
