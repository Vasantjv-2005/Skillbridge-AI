import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const educationSchema = z.object({
  educationLevel: z.string().min(1, "Education level is required"),
  degree: z.string().min(1, "Degree is required"),
  fieldOfStudy: z.string().optional(),
  institutionName: z.string().min(2, "Institution name is required"),
  graduationYear: z.string().optional(),
});

export type EducationFormValues = z.infer<typeof educationSchema>;

interface EducationInformationFormProps {
  onSave: (values: EducationFormValues) => void;
  onCancel: () => void;
  initialValues?: Partial<EducationFormValues>;
  className?: string;
}

/**
 * Editable education background form.
 */
export function EducationInformationForm({
  onSave,
  onCancel,
  initialValues,
  className,
}: EducationInformationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EducationFormValues>({
    resolver: zodResolver(educationSchema),
    defaultValues: {
      educationLevel: initialValues?.educationLevel ?? "",
      degree: initialValues?.degree ?? "",
      fieldOfStudy: initialValues?.fieldOfStudy ?? "",
      institutionName: initialValues?.institutionName ?? "",
      graduationYear: initialValues?.graduationYear ?? "",
    },
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (initialValues) {
      reset({
        educationLevel: initialValues.educationLevel ?? "",
        degree: initialValues.degree ?? "",
        fieldOfStudy: initialValues.fieldOfStudy ?? "",
        institutionName: initialValues.institutionName ?? "",
        graduationYear: initialValues.graduationYear ?? "",
      });
    }
  }, [initialValues, reset]);

  const onSubmit = (values: EducationFormValues) => {
    onSave(values);
    reset(values);
  };

  // Education level options
  const educationLevels = [
    "Student",
    "Recent Graduate",
    "Bachelor's Degree",
    "Master's Degree",
    "PhD",
    "Other",
  ] as const;

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
          Education Background
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Education Level */}
          <div>
            <Label htmlFor="educationLevel">Education Level</Label>
            <select
              id="educationLevel"
              {...register("educationLevel")}
              className="h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-text-primary"
              disabled={isSubmitting}
            >
              <option value="" disabled>
                Select education level
              </option>
              {educationLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.educationLevel && (
              <p className="type-caption text-error mt-1">{errors.educationLevel.message}</p>
            )}
          </div>

          {/* Degree */}
          <div>
            <Label htmlFor="degree">Degree</Label>
            <Input
              id="degree"
              {...register("degree")}
              className={cn(
                "border-input",
                errors.degree && "border-error ring-error",
              )}
              placeholder="Bachelor of Science in Computer Science"
              disabled={isSubmitting}
            />
            {errors.degree && (
              <p className="type-caption text-error mt-1">{errors.degree.message}</p>
            )}
          </div>

          {/* Field of Study (optional) */}
          <div>
            <Label htmlFor="fieldOfStudy">Field of Study</Label>
            <Input
              id="fieldOfStudy"
              {...register("fieldOfStudy")}
              className="border-input"
              placeholder="e.g., Computer Science, Engineering, Mathematics"
              disabled={isSubmitting}
            />
          </div>

          {/* Institution Name */}
          <div>
            <Label htmlFor="institutionName">Institution Name</Label>
            <Input
              id="institutionName"
              {...register("institutionName")}
              className={cn(
                "border-input",
                errors.institutionName && "border-error ring-error",
              )}
              placeholder="Stanford University"
              disabled={isSubmitting}
            />
            {errors.institutionName && (
              <p className="type-caption text-error mt-1">{errors.institutionName.message}</p>
            )}
          </div>

          {/* Graduation Year (optional) */}
          <div>
            <Label htmlFor="graduationYear">Graduation Year</Label>
            <Input
              id="graduationYear"
              type="number"
              {...register("graduationYear")}
              className="border-input"
              placeholder="2020"
              disabled={isSubmitting}
            />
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