import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Compass } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const careerSchema = z.object({
  currentCareerStatus: z.string().min(1, "Current career status is required"),
  currentRole: z.string().optional(),
  experienceLevel: z.string().min(1, "Experience level is required"),
  careerInterests: z.string().array().min(1, "Select at least one career interest"),
  preferredDirection: z.string().optional(),
});

export type CareerFormValues = z.infer<typeof careerSchema>;

interface CareerInformationFormProps {
  onSave: (values: CareerFormValues) => void;
  onCancel: () => void;
  initialValues?: Partial<CareerFormValues>;
  className?: string;
}

/**
 * Editable career information form.
 */
export function CareerInformationForm({
  onSave,
  onCancel,
  initialValues,
  className,
}: CareerInformationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CareerFormValues>({
    resolver: zodResolver(careerSchema),
    defaultValues: {
      currentCareerStatus: initialValues?.currentCareerStatus ?? "",
      currentRole: initialValues?.currentRole ?? "",
      careerInterests: initialValues?.careerInterests ?? [],
      experienceLevel: initialValues?.experienceLevel ?? "",
      preferredDirection: initialValues?.preferredDirection ?? "",
    },
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (initialValues) {
      reset({
        currentCareerStatus: initialValues.currentCareerStatus ?? "",
        currentRole: initialValues.currentRole ?? "",
        experienceLevel: initialValues.experienceLevel ?? "",
        careerInterests: initialValues.careerInterests ?? [],
        preferredDirection: initialValues.preferredDirection ?? "",
      });
    }
  }, [initialValues, reset]);

  // Experience level options
  const experienceLevels = [
    "Student",
    "Recent Graduate",
    "0–2 years",
    "3–5 years",
    "6–10 years",
    "11–15 years",
    "15+ years",
  ] as const;

  // Career status options (matching onboarding types)
  const careerStatuses = [
    "Student",
    "Recent Graduate",
    "Working Professional",
    "Career Switcher",
    "Other",
  ] as const;

  // Career interests options
  const careerInterestsOptions = [
    "Software Engineering",
    "Product Management",
    "Data Science",
    "Design",
    "DevOps",
    "Cloud Computing",
    "Cybersecurity",
    "AI/ML",
    "Mobile Development",
    "Other",
  ] as const;

  const onSubmit = (values: CareerFormValues) => {
    onSave(values);
    reset(values);
  };

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
          Career Information
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Current Career Status */}
          <div>
            <Label htmlFor="currentCareerStatus">Current Career Status</Label>
            <select
              id="currentCareerStatus"
              {...register("currentCareerStatus")}
              className="h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-text-primary"
              disabled={isSubmitting}
            >
              <option value="" disabled>
                Select career status
              </option>
              {careerStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.currentCareerStatus && (
              <p className="type-caption text-error mt-1">{errors.currentCareerStatus.message}</p>
            )}
          </div>

          {/* Current Role (optional) */}
          <div>
            <Label htmlFor="currentRole">Current Role</Label>
            <Input
              id="currentRole"
              type="text"
              {...register("currentRole")}
              className="border-input"
              placeholder="e.g., Software Engineer, Product Manager"
              disabled={isSubmitting}
            />
            {errors.currentRole && (
              <p className="type-caption text-error mt-1">{errors.currentRole.message}</p>
            )}
          </div>

          {/* Experience Level */}
          <div>
            <Label htmlFor="experienceLevel">Experience Level</Label>
            <select
              id="experienceLevel"
              {...register("experienceLevel")}
              className="h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-text-primary"
              disabled={isSubmitting}
            >
              <option value="" disabled>
                Select experience level
              </option>
              {experienceLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.experienceLevel && (
              <p className="type-caption text-error mt-1">{errors.experienceLevel.message}</p>
            )}
          </div>

          {/* Career Interests */}
          <div>
            <Label htmlFor="careerInterests">Career Interests</Label>
            <select
              id="careerInterests"
              multiple
              {...register("careerInterests")}
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-text-primary"
              disabled={isSubmitting}
              size={6}
            >
              {careerInterestsOptions.map((interest) => (
                <option key={interest} value={interest}>
                  {interest}
                </option>
              ))}
            </select>
            {errors.careerInterests && (
              <p className="type-caption text-error mt-1">{errors.careerInterests.message}</p>
            )}
          </div>

          {/* Preferred Direction (optional) */}
          <div>
            <Label htmlFor="preferredDirection">Preferred Career Direction</Label>
            <Input
              id="preferredDirection"
              type="text"
              {...register("preferredDirection")}
              className="border-input"
              placeholder="e.g., Senior Software Engineering, Engineering Management"
              disabled={isSubmitting}
            />
            {errors.preferredDirection && (
              <p className="type-caption text-error mt-1">{errors.preferredDirection.message}</p>
            )}
          </div>

          {/* Save and Cancel buttons */}
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              Save Changes
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}