"use client";

import * as React from "react";
import { Layers, ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { experienceSchema, type ExperienceFormData } from "@/features/onboarding/schemas/onboarding.schema";
import { EXPERIENCE_LEVELS } from "@/features/auth/types/auth.types";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingExperienceStepProps {
  data: Partial<ExperienceFormData>;
  onDataChange: (data: Partial<ExperienceFormData>) => void;
  onBack: () => void;
  onContinue: () => void;
  isValid: boolean;
}

export function OnboardingExperienceStep({
  data,
  onDataChange,
  onBack,
  onContinue,
  isValid,
}: OnboardingExperienceStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ExperienceFormData>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      experienceLevel: data.experienceLevel ?? "",
      currentSkills: data.currentSkills ?? [],
      experienceDescription: data.experienceDescription ?? "",
    },
  });

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    const current = data.currentSkills ?? [];
    if (!current.includes(trimmed)) {
      const updated = [...current, trimmed];
      onDataChange({ currentSkills: updated });
      setValue("currentSkills", updated);
    }
  };

  const removeSkill = (skill: string) => {
    const current = data.currentSkills ?? [];
    const updated = current.filter((s) => s !== skill);
    onDataChange({ currentSkills: updated });
    setValue("currentSkills", updated);
  };

  const onSubmit = (formData: ExperienceFormData) => {
    onDataChange(formData);
    onContinue();
  };

  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-[1.5rem] font-semibold text-text-primary">
              Experience & Skills
            </CardTitle>
          </div>
          <CardDescription className="text-text-secondary">
            Share your experience level and current skills so we can tailor recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              id="experienceLevel"
              label="Experience level"
              error={errors.experienceLevel?.message}
              required
            >
              <Select
                {...register("experienceLevel")}
                onValueChange={(val) => onDataChange({ ...data, experienceLevel: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  {EXPERIENCE_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium text-text-primary">Current skills</Label>
                  <p className="text-xs text-text-muted">
                    Add skills you&apos;re proficient in
                  </p>
                </div>
                <p className="text-xs font-medium text-text-secondary">
                  {data.currentSkills?.length ?? 0} added
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(data.currentSkills ?? []).map((skill, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-text-secondary">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-md p-1 text-text-muted hover:bg-muted hover:text-text-primary transition-colors"
                    >
                      <span className="sr-only">Remove skill</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2 rounded-lg border border-dashed border-border-strong bg-card/50 px-3 py-1.5 cursor-pointer hover:border-blue-light hover:bg-blue-soft/30 transition-colors" onKeyDown={(e) => { if (e.key === "Enter") { const input = e.currentTarget.querySelector("input"); if (input) input.focus(); } }} onClick={() => {
                  const input = document.getElementById("new-skill-input");
                  if (input) input.focus();
                }}>
                  <input
                    id="new-skill-input"
                    type="text"
                    placeholder="Add a skill…"
                    className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill(e.currentTarget.value);
                        e.currentTarget.value = "";
                      }
                    }}
                  />
                  <Plus className="h-3 w-3 text-text-muted" aria-hidden="true" />
                </div>
              </div>

              {errors.currentSkills && (
                <p className="mt-1 text-xs text-status-error">
                  {errors.currentSkills.message}
                </p>
              )}
            </div>

            <FormField
              id="experienceDescription"
              label="Experience description (optional)"
              description="Briefly describe your professional or academic experience."
              error={errors.experienceDescription?.message}
            >
              <Input
                {...register("experienceDescription")}
                type="text"
                placeholder="e.g. 3 years of frontend development experience with React and TypeScript"
                aria-label="Experience description"
              />
            </FormField>
          </form>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back
          </Button>
          <Button
            type="submit"
            disabled={!isValid}
          >
            Continue <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

OnboardingExperienceStep.displayName = "OnboardingExperienceStep";
