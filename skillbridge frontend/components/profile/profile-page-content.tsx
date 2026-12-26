"use client";

import * as React from "react";

import { CareerInformationForm, type CareerFormValues } from "@/components/profile/career-information-form";
import { EducationInformationForm, type EducationFormValues } from "@/components/profile/education-information-form";
import { PersonalInformationForm, type PersonalInfoFormValues } from "@/components/profile/personal-information-form";
import { ProfileCompletionCard } from "@/components/profile/profile-completion-card";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileSkillsSection } from "@/components/profile/profile-skills-section";
import { useDemoUser } from "@/hooks/use-demo-user";

interface ProfileSkill {
  id: string;
  name: string;
  category: string;
}

interface ProfileState {
  personalInfo: PersonalInfoFormValues;
  education: EducationFormValues;
  career: CareerFormValues;
  skills: ProfileSkill[];
}

export function ProfilePageContent() {
  const demoUser = useDemoUser();
  const [isEditing, setIsEditing] = React.useState(false);
  const [duplicateSkillName, setDuplicateSkillName] = React.useState("");
  const [formValues, setFormValues] = React.useState<ProfileState>(() => ({
    personalInfo: {
      fullName: demoUser.name,
      email: demoUser.email,
      phone: "",
      location: "",
      professionalIntroduction: "",
    },
    education: {
      educationLevel: "",
      degree: "",
      fieldOfStudy: "",
      institutionName: "",
      graduationYear: "",
    },
    career: {
      currentCareerStatus: "Working Professional",
      currentRole: "",
      experienceLevel: "",
      careerInterests: demoUser.interests,
      preferredDirection: "",
    },
    skills: demoUser.skills.map((skill, index) => ({
      id: `demo-skill-${index + 1}`,
      name: skill.name,
      category: skill.category,
    })),
  }));

  const toggleEdit = () => setIsEditing((previous) => !previous);
  const totalSections = 4;
  const completedSections = [
    Boolean(formValues.personalInfo.fullName.trim() && formValues.personalInfo.email.trim()),
    Boolean(
      formValues.education.educationLevel &&
        formValues.education.degree &&
        formValues.education.institutionName.trim()
    ),
    Boolean(
      formValues.career.currentCareerStatus.trim() &&
        formValues.career.experienceLevel &&
        formValues.career.careerInterests.length
    ),
    formValues.skills.length > 0,
  ].filter(Boolean).length;

  const handleAddSkill = (name: string, category: string) => {
    const normalizedName = name.trim().toLowerCase();
    if (
      !normalizedName ||
      formValues.skills.some((skill) => skill.name.trim().toLowerCase() === normalizedName)
    ) {
      setDuplicateSkillName(name);
      return;
    }

    setFormValues((previous) => ({
      ...previous,
      skills: [
        ...previous.skills,
        { id: `skill-${Date.now()}`, name: name.trim(), category },
      ],
    }));
    setDuplicateSkillName("");
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <ProfileHeader
          completionPercentage={Math.round(
            (completedSections / totalSections) * 100
          )}
          user={{
            name: formValues.personalInfo.fullName,
            email: formValues.personalInfo.email,
            currentRole: formValues.career.currentRole,
            onEdit: isEditing ? undefined : toggleEdit,
          }}
        />

        {isEditing ? (
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <PersonalInformationForm
              initialValues={formValues.personalInfo}
              onSave={(values) => {
                setFormValues((previous) => ({ ...previous, personalInfo: values }));
              }}
              onCancel={toggleEdit}
            />
            <EducationInformationForm
              initialValues={formValues.education}
              onSave={(values) => {
                setFormValues((previous) => ({ ...previous, education: values }));
              }}
              onCancel={toggleEdit}
            />
            <CareerInformationForm
              initialValues={formValues.career}
              onSave={(values) => {
                setFormValues((previous) => ({ ...previous, career: values }));
              }}
              onCancel={toggleEdit}
            />
          </div>
        ) : null}

        <ProfileSkillsSection
          skills={formValues.skills}
          onAddSkill={handleAddSkill}
          onRemoveSkill={(skillId) => {
            setFormValues((previous) => ({
              ...previous,
              skills: previous.skills.filter((skill) => skill.id !== skillId),
            }));
            setDuplicateSkillName("");
          }}
          onDuplicateAttempt={(name) => setDuplicateSkillName(name ?? "")}
        />
        {duplicateSkillName ? (
          <p className="type-caption text-error" role="alert">
            {duplicateSkillName} is already in your skills.
          </p>
        ) : null}

        <ProfileCompletionCard
          totalSections={totalSections}
          completedSections={completedSections}
        />
      </div>
    </main>
  );
}
