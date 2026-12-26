import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { User } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDemoUser } from "@/hooks/use-demo-user";

const personalInfoSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100, "Name is too long"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  location: z.string().optional(),
  professionalIntroduction: z.string().optional(),
});

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>;

interface PersonalInformationFormProps {
  onSave: (values: PersonalInfoFormValues) => void;
  onCancel: () => void;
  initialValues?: Partial<PersonalInfoFormValues>;
  className?: string;
}

/**
 * Editable personal information form with validation.
 */
export function PersonalInformationForm({
  onSave,
  onCancel,
  initialValues,
  className,
}: PersonalInformationFormProps) {
  const defaultUser = useDemoUser();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: initialValues?.fullName ?? defaultUser.name,
      email: initialValues?.email ?? defaultUser.email,
      phone: initialValues?.phone ?? "",
      location: initialValues?.location ?? "",
      professionalIntroduction: initialValues?.professionalIntroduction ?? "",
    },
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (initialValues) {
      reset({
        fullName: initialValues.fullName ?? defaultUser.name,
        email: initialValues.email ?? defaultUser.email,
        phone: initialValues.phone ?? "",
        location: initialValues.location ?? "",
        professionalIntroduction: initialValues.professionalIntroduction ?? "",
      });
    }
  }, [defaultUser.email, defaultUser.name, initialValues, reset]);

  const onSubmit = (values: PersonalInfoFormValues) => {
    onSave(values);
    reset(values);
  };

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-4 w-4 text-primary" aria-hidden="true" />
          Personal Information
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          {/* Full Name */}
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              {...register("fullName")}
              className={cn(
                "border-input",
                errors.fullName && "border-error ring-error",
              )}
              placeholder="Alex Johnson"
              disabled={isSubmitting}
            />
            {errors.fullName && (
              <p className="type-caption text-error mt-1">{errors.fullName.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              className={cn(
                "border-input",
                errors.email && "border-error ring-error",
              )}
              placeholder="alex.johnson@skillbridge.ai"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="type-caption text-error mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Phone Number (optional) */}
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              {...register("phone", { valueAsNumber: false })}
              className="border-input"
              placeholder="+1 (555) 123-4567"
              disabled={isSubmitting}
            />
          </div>

          {/* Location (optional) */}
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              {...register("location")}
              className="border-input"
              placeholder="San Francisco, CA"
              disabled={isSubmitting}
            />
          </div>

          {/* Professional Introduction (optional) */}
          <div>
            <Label htmlFor="professionalIntroduction">Professional Introduction</Label>
            <Textarea
              id="professionalIntroduction"
              {...register("professionalIntroduction")}
              rows={3}
              className="border-input resize-y"
              placeholder="Tell us about your professional background and goals..."
              disabled={isSubmitting}
            />
          </div>

          {/* Save and Cancel buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
            >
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