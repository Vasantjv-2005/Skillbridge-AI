"use client";

import * as React from "react";
import { BookOpen, ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { educationSchema, type EducationFormData } from "@/features/onboarding/schemas/onboarding.schema";
import { EDUCATION_LEVELS } from "@/features/auth/types/auth.types";
import { FADE_IN_UP } from "@/lib/motion";
import { motion } from "framer-motion";

interface OnboardingEducationStepProps {
  data: Partial<EducationFormData>;
  onDataChange: (data: Partial<EducationFormData>) => void;
  onBack: () => void;
  onContinue: () => void;
  isValid: boolean;
}

export function OnboardingEducationStep({
  data,
  onDataChange,
  onBack,
  onContinue,
  isValid,
}: OnboardingEducationStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EducationFormData>({
    resolver: zodResolver(educationSchema),
    defaultValues: {
      educationLevel: data.educationLevel ?? "",
      degreeOrQualification: data.degreeOrQualification ?? "",
      fieldOfStudy: data.fieldOfStudy ?? "",
      graduationYear: data.graduationYear ?? "",
    },
  });

  const onSubmit = (formData: EducationFormData) => {
    onDataChange(formData);
    onContinue();
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 55 }, (_, i) => currentYear - i);

  return (
    <motion.div {...FADE_IN_UP} className="space-y-8">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-[1.5rem] font-semibold text-text-primary">
              Education Background
            </CardTitle>
          </div>
          <CardDescription className="text-text-secondary">
            Tell us about your education so we can better understand your background.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              id="educationLevel"
              label="Education level"
              error={errors.educationLevel?.message}
              required
            >
              <Select
                {...register("educationLevel")}
                onValueChange={(val) => onDataChange({ ...data, educationLevel: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select education level" />
                </SelectTrigger>
                <SelectContent>
                  {EDUCATION_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="degreeOrQualification"
              label="Degree or qualification"
              description="e.g. Bachelor of Science in Computer Science"
              error={errors.degreeOrQualification?.message}
              required
            >
              <Input
                {...register("degreeOrQualification")}
                placeholder="Bachelor of Science in Computer Science"
                aria-label="Degree or qualification"
              />
            </FormField>

            <FormField
              id="fieldOfStudy"
              label="Field of study"
              error={errors.fieldOfStudy?.message}
              required
            >
              <Input
                {...register("fieldOfStudy")}
                placeholder="e.g. Computer Science, Business, Engineering"
                aria-label="Field of study"
              />
            </FormField>

            <FormField
              id="graduationYear"
              label="Graduation year"
              error={errors.graduationYear?.message}
              required
            >
              <Select
                {...register("graduationYear")}
                onValueChange={(val) => onDataChange({ ...data, graduationYear: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select graduation year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

OnboardingEducationStep.displayName = "OnboardingEducationStep";
