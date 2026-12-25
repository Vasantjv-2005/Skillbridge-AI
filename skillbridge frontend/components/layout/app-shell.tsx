"use client";

import * as React from "react";

import { SidebarProvider } from "@/hooks/use-sidebar";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";
import { MobileNav } from "./mobile-nav";
import { MainContainer } from "./main-container";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Shared application shell wrapping all `(dashboard)` routes.
 * Provides skip link, responsive sidebar/drawer navigation, top bar,
 * and consistent main content spacing.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-tooltip)] focus:rounded-md focus:bg-navy-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <MobileNav />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar />
          <MainContainer>{children}</MainContainer>
        </div>
      </div>
    </SidebarProvider>
  );
}
