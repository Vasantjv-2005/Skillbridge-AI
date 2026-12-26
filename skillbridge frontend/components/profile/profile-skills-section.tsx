import * as React from "react";
import { Sparkles, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Skill {
  id: string;
  name: string;
  category: string;
}

interface ProfileSkillsSectionProps {
  skills: Skill[];
  onAddSkill: (name: string, category: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onDuplicateAttempt: (name: string | null) => void;
  className?: string;
}

/**
 * Skills management section for profile editing.
 */
export function ProfileSkillsSection({
  skills,
  onAddSkill,
  onRemoveSkill,
  onDuplicateAttempt,
  className,
}: ProfileSkillsSectionProps) {
  const hasSkills = skills.length > 0;
  const [newSkillName, setNewSkillName] = React.useState("");

  const addSkill = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newSkillName.trim();
    if (!name) return;

    if (skills.some((skill) => skill.name.trim().toLowerCase() === name.toLowerCase())) {
      onDuplicateAttempt(name);
      return;
    }

    onAddSkill(name, "technical");
    setNewSkillName("");
    onDuplicateAttempt(null);
  };

  const skillElements = skills.map((skill) => (
    <div
      key={skill.id}
      className={cn(
        "flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-surface-main text-xs font-medium",
        "transition-colors hover:bg-blue-soft hover:text-primary"
      )}
    >
      <span className="flex items-center gap-1.5">
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        {skill.name}
      </span>
      <span className="text-text-muted capitalize">{skill.category}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="rounded-md"
        onClick={() => onRemoveSkill(skill.id)}
        aria-label={`Remove ${skill.name}`}
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </Button>
    </div>
  ));

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="type-body-sm font-medium text-navy-primary">
              {skills.length} skill{s(skills.length)}
            </h3>
            <p className="type-caption text-text-secondary">
              Manage your skill inventory
            </p>
          </div>

          <form onSubmit={addSkill} className="flex w-full gap-2 sm:w-auto">
            <Input
              value={newSkillName}
              onChange={(event) => {
                setNewSkillName(event.target.value);
                onDuplicateAttempt(null);
              }}
              placeholder="Add a skill"
              aria-label="New skill name"
              className="sm:w-48"
            />
            <Button type="submit" variant="outline" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </Button>
          </form>
        </div>

        {hasSkills ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {skillElements}
          </div>
        ) : (
          <div className="text-center py-8">
            <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted" aria-hidden="true" />
            <h3 className="type-body-sm font-medium text-text-secondary">No skills added</h3>
            <p className="type-caption text-text-muted">Add skills to your profile to get personalized career recommendations.</p>
          </div>
        )}
      </CardContent>

      <CardContent className="mt-6 border-t border-border pt-6">
        <p className="type-caption text-text-secondary">
          Add skills from your experience, education, or certifications
        </p>
      </CardContent>
    </Card>
  );
}

function s(count: number) {
  return count !== 1 ? "s" : "";
}