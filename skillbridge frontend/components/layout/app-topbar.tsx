"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Bell, User, Settings, LogIn, ChevronRight } from "lucide-react";

import {
  ALL_NAV_ITEMS,
  SIDEBAR_NAV_SECTIONS,
} from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useSidebar } from "@/hooks/use-sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
 * notification icon UI shell, and account menu.
 */
export function AppTopbar() {
  const pathname = usePathname();
  const { setMobileOpen } = useSidebar();
  const context = resolveTopbarContext(pathname);

  return (
    <header className="sticky top-0 z-[var(--z-topbar)] flex h-[var(--topbar-height)] w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6 lg:px-8">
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

        <nav aria-label="Current location" className="flex min-w-0 items-center gap-1.5">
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

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-text-secondary" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Notifications will connect in a later phase
          </TooltipContent>
        </Tooltip>

        <div className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open account menu"
              className="flex items-center gap-2.5 rounded-full p-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:rounded-md sm:px-2 sm:py-1 sm:hover:bg-muted cursor-pointer"
            >
              <Avatar size="sm" className="h-8 w-8">
                <AvatarFallback>SB</AvatarFallback>
              </Avatar>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-xs font-semibold text-text-primary">
                  Workspace
                </span>
                <span className="block text-[11px] text-text-muted">
                  Guest
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium text-text-primary">
                  Guest Workspace
                </p>
                <p className="text-xs text-text-muted">
                  Authentication not yet connected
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
            <DropdownMenuItem asChild>
              <Link href={ROUTES.login}>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
