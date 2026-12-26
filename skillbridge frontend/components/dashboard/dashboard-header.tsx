"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/constants/routes";

interface DashboardHeaderProps {
  userName: string;
  careerStatusLabel: string;
  profileCompletion: number;
  primaryActionLabel: string;
  primaryActionHref: string;
  className?: string;
}

const emptySubscribe = () => () => {};

/**
 * Compact SaaS command header for the main dashboard.
 */
export function DashboardHeader({
  userName,
  careerStatusLabel,
  profileCompletion,
  primaryActionLabel,
  primaryActionHref,
  className,
}: DashboardHeaderProps) {
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const initials =
    userName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  const dateString = isMounted
    ? new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <header
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between sm:p-6",
        className
      )}
    >
      <div className="flex items-start gap-4 min-w-0">
        <Avatar size="lg" className="h-12 w-12 shrink-0 ring-2 ring-blue-light">
          <AvatarFallback className="bg-navy-primary text-white font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-navy-primary sm:text-2xl truncate">
              Welcome back, {userName}
            </h1>
            <Badge variant="secondary" size="sm">
              {careerStatusLabel}
            </Badge>
          </div>
          <p className="text-sm text-text-secondary">
            Track your readiness, skill gaps, and transition milestones from one
            workspace.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-navy-primary">
              <span
                className="h-1.5 w-1.5 rounded-full bg-blue-primary"
                aria-hidden="true"
              />
              {profileCompletion}% Profile Complete (Demo)
            </span>
            {dateString ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {dateString}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <Button asChild variant="outline" size="sm">
          <Link href={APP_ROUTES.profile}>Edit Profile</Link>
        </Button>
        <Button asChild size="default">
          <Link href={primaryActionHref}>
            {primaryActionLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
