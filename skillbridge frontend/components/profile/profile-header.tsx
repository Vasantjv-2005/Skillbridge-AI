import * as React from "react";
import { Shield } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileHeaderProps {
  user: {
    name: string;
    email: string;
    currentRole?: string;
    onEdit?: () => void;
  };
  completionPercentage?: number;
  className?: string;
}

/**
 * Profile header with avatar, personal information, and completion indicator.
 */
export function ProfileHeader({
  user,
  completionPercentage: suppliedCompletionPercentage,
  className,
}: ProfileHeaderProps) {
  const completionPercentage =
    suppliedCompletionPercentage ?? calculateCompletion(user);

  return (
    <Card className={cn("p-6 sm:p-8 border-t-4 border-primary", className)}>
      <CardHeader className="flex flex-col sm:flex-row items-start gap-6 sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar
            className="h-14 w-14"
            size="lg"
          >
            <AvatarFallback>
              {user.name
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="type-page-title font-semibold text-navy-primary sm:text-2xl">{user.name}</h2>
          <p className="type-body-sm text-text-secondary">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-text-muted" aria-hidden="true" />
          <Badge variant="secondary" size="sm">
            Onboarded
          </Badge>
        </div>
        {user.onEdit ? (
          <Button type="button" variant="outline" size="sm" onClick={user.onEdit}>
            Edit Profile
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
        {/* Current Role */}
        <div>
          <CardTitle className="type-label text-text-secondary">Current Role</CardTitle>
          <p className="type-body-sm font-medium text-navy-primary">{user.currentRole || "Not specified"}</p>
        </div>

        {/* Profile Completion */}
        <div>
          <CardTitle className="type-label text-text-secondary">Completion</CardTitle>
          <div
            className="w-full h-2 bg-border rounded-md overflow-hidden mt-1"
            role="progressbar"
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completionPercentage}
          >
            <div
              className="h-full rounded-md bg-primary"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <p className="type-caption text-xs text-text-secondary text-center mt-1">{completionPercentage}% complete</p>
        </div>

        {/* Email */}
        <div>
          <CardTitle className="type-label text-text-secondary">Email</CardTitle>
          <p className="type-body-sm text-text-secondary">{user.email}</p>
        </div>

        {/* Location / Role status */}
        {user.currentRole ? (
          <div>
            <CardTitle className="type-label text-text-secondary">Role</CardTitle>
            <p className="type-body-sm text-text-secondary">{user.currentRole}</p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function calculateCompletion(user: {
  name: string;
  email: string;
  currentRole?: string;
}): number {
  let score = 0;
  if (user.name && user.name.trim()) score += 25;
  if (user.email && user.email.trim()) score += 25;
  if (user.currentRole && user.currentRole.trim()) score += 25;
  if (score > 100) score = 100;
  return score;
}