"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { OnboardingLayout } from "@/components/onboarding/onboarding-layout";
import {
  OnboardingWelcomeStep,
  OnboardingEducationStep,
  OnboardingStatusStep,
  OnboardingInterestsStep,
  OnboardingExperienceStep,
  OnboardingReviewStep,
  OnboardingComplete,
} from "@/components/onboarding";
import {
  ONBOARDING_STEPS,
  type OnboardingStep,
} from "@/features/onboarding/types/onboarding.types";
import { educationSchema, statusSchema, interestsSchema, experienceSchema } from "@/features/onboarding/schemas/onboarding.schema";
import { ROUTES } from "@/constants/routes";

const STEP_ORDER: OnboardingStep[] = ONBOARDING_STEPS.map((s) => s.id);

export function OnboardingPageClient() {
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
  const [formData, setFormData] = React.useState({
    educationLevel: "",
    degreeOrQualification: "",
    fieldOfStudy: "",
    graduationYear: "",
    careerStatus: "",
    careerInterests: [] as string[],
    experienceLevel: "",
    currentSkills: [] as string[],
    experienceDescription: "",
  });

  const currentStep: OnboardingStep = STEP_ORDER[currentStepIndex] as OnboardingStep;

  const validateStep = (step: OnboardingStep): boolean => {
    switch (step) {
      case "education":
        return educationSchema.safeParse({
          educationLevel: formData.educationLevel,
          degreeOrQualification: formData.degreeOrQualification,
          fieldOfStudy: formData.fieldOfStudy,
          graduationYear: formData.graduationYear,
        }).success;
      case "status":
        return statusSchema.safeParse({
          careerStatus: formData.careerStatus,
        }).success;
      case "interests":
        return interestsSchema.safeParse({
          careerInterests: formData.careerInterests,
        }).success;
      case "experience":
        return experienceSchema.safeParse({
          experienceLevel: formData.experienceLevel,
          currentSkills: formData.currentSkills,
          experienceDescription: formData.experienceDescription,
        }).success;
      default:
        return true;
    }
  };

  const goNext = () => {
    if (currentStep === "complete") return;
    if (!validateStep(currentStep)) return;
    setCurrentStepIndex((prev) => prev + 1);
  };

  const goBack = () => {
    if (currentStepIndex === 0) return;
    setCurrentStepIndex((prev) => prev - 1);
  };

  const router = useRouter();

  const updateData = (partial: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...partial }));
  };

  return (
    <OnboardingLayout currentStep={currentStep}>
      {currentStep === "welcome" && (
        <OnboardingWelcomeStep onContinue={goNext} />
      )}
      {currentStep === "education" && (
        <OnboardingEducationStep
          data={{
            educationLevel: formData.educationLevel,
            degreeOrQualification: formData.degreeOrQualification,
            fieldOfStudy: formData.fieldOfStudy,
            graduationYear: formData.graduationYear,
          }}
          onDataChange={updateData}
          onBack={goBack}
          onContinue={goNext}
          isValid={validateStep("education")}
        />
      )}
      {currentStep === "status" && (
        <OnboardingStatusStep
          data={{ careerStatus: formData.careerStatus }}
          onDataChange={updateData}
          onBack={goBack}
          onContinue={goNext}
          isValid={validateStep("status")}
        />
      )}
      {currentStep === "interests" && (
        <OnboardingInterestsStep
          data={{ careerInterests: formData.careerInterests }}
          onDataChange={updateData}
          onBack={goBack}
          onContinue={goNext}
          isValid={validateStep("interests")}
        />
      )}
      {currentStep === "experience" && (
        <OnboardingExperienceStep
          data={{
            experienceLevel: formData.experienceLevel,
            currentSkills: formData.currentSkills,
            experienceDescription: formData.experienceDescription,
          }}
          onDataChange={updateData}
          onBack={goBack}
          onContinue={goNext}
          isValid={validateStep("experience")}
        />
      )}
      {currentStep === "review" && (
        <OnboardingReviewStep
          data={formData}
          onBack={goBack}
          onComplete={() => setCurrentStepIndex((prev) => prev + 1)}
        />
      )}
      {currentStep === "complete" && (
        <OnboardingComplete
          onContinueToDashboard={() => router.push(ROUTES.dashboard)}
        />
      )}
    </OnboardingLayout>
  );
}
