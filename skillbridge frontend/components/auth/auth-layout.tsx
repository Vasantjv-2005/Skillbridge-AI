"use client";

import * as React from "react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

interface AuthLayoutProps {
  children: React.ReactNode;
}

/**
 * Authentication-specific layout.
 * Distraction-free: no sidebar, no topbar navigation.
 * Centered content with SkillBridge AI branding.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-main">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <Link
            href={ROUTES.home}
            className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="SkillBridge AI home"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-primary text-white">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 17C6.5 11 11 7 20 7"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M15 4L20 7L15 10"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="5.5" cy="17.5" r="2.25" fill="#99F6E4" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-navy-primary">
                SkillBridge{" "}
                <span className="font-bold text-blue-primary">AI</span>
              </span>
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-text-muted">
                Career Intelligence
              </span>
            </span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}

AuthLayout.displayName = "AuthLayout";
