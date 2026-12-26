"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, LogOut, Menu, Settings, User } from "lucide-react";

import { ALL_NAV_ITEMS, SIDEBAR_NAV_SECTIONS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useSidebar } from "@/hooks/use-sidebar";
import { IS_DEVELOPMENT, useAuth } from "@/components/auth/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function resolveTopbarContext(pathname: string): {
  section?: string;
  title: string;
} {
  for (const section of SIDEBAR_NAV_SECTIONS) {
    const match = section.items.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
    if (match) {
      return { section: section.label, title: match.title };
    }
  }

  const footerMatch = ALL_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (footerMatch) {
    return { section: "Workspace", title: footerMatch.title };
  }

  if (pathname === "/design-system") {
    return { section: "Foundation", title: "Design System" };
  }

  return { title: "SkillBridge AI" };
}

/**
 * Shared top navigation shell for application routes.
 * Includes responsive drawer trigger, contextual breadcrumb label,
 * preview notification popover, and account menu.
 */
export function AppTopbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setMobileOpen } = useSidebar();
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = React.useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const context = resolveTopbarContext(pathname);
  const accountLabel = user?.email ?? "Account";
  const emailName = accountLabel.split("@")[0] ?? "U";
  const accountInitials = emailName
    .split(/[.\-_\s]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace(ROUTES.login);
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Sign out could not be confirmed. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-[var(--z-topbar)] flex h-[var(--topbar-height)] w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>

          <nav
            aria-label="Current location"
            className="flex min-w-0 items-center gap-1.5"
          >
            {context.section ? (
              <>
                <span className="hidden truncate text-xs font-medium text-text-muted sm:inline">
                  {context.section}
                </span>
                <ChevronRight
                  className="hidden h-3.5 w-3.5 shrink-0 text-text-muted sm:inline"
                  aria-hidden="true"
                />
              </>
            ) : null}
            <span className="truncate text-sm font-semibold text-navy-primary">
              {context.title}
            </span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {IS_DEVELOPMENT ? (
            <span className="hidden sm:inline-flex items-center rounded-full border border-blue-light bg-blue-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-primary">
              Frontend Preview
            </span>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Notifications"
              >
                <Bell
                  className="h-4 w-4 text-text-secondary"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy-primary">
                  Notifications
                </span>
                <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[10px] font-medium text-blue-primary">
                  Preview
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="px-3 py-4 text-center">
                <p className="text-xs font-medium text-text-primary">
                  No live notifications yet
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
                  Real-time alerts and activity updates will appear here after
                  backend integration.
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <div
            className="mx-0.5 hidden h-5 w-px bg-border sm:block"
            aria-hidden="true"
          />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open account menu"
                className="flex items-center gap-2.5 rounded-full p-0.5 transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:rounded-lg sm:px-2 sm:py-1 sm:hover:bg-blue-soft/60 cursor-pointer"
              >
                <Avatar size="sm" className="h-8 w-8">
                  <AvatarFallback>{accountInitials || "U"}</AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-[160px] truncate text-xs font-semibold text-text-primary">
                    {accountLabel}
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    {user?.role === "admin" ? "Administrator" : "Member"}
                  </span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-0.5">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {accountLabel}
                  </p>
                  <p className="text-xs text-text-muted">
                    {user?.role === "admin" ? "Administrator" : "Member"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.profile}>
                  <User className="h-4 w-4" aria-hidden="true" />
                  My Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={ROUTES.settings}>
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isLoggingOut}
                onSelect={(event) => {
                  event.preventDefault();
                  void handleLogout();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {isLoggingOut ? "Signing out…" : "Sign out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      {logoutError ? (
        <p
          role="alert"
          className="border-b border-status-error-border bg-status-error-soft px-4 py-2 text-sm text-status-error sm:px-6 lg:px-8"
        >
          {logoutError}
        </p>
      ) : null}
    </>
  );
}
