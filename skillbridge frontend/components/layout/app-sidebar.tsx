"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import {
  SIDEBAR_FOOTER_ITEMS,
  SIDEBAR_NAV_SECTIONS,
} from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useSidebar } from "@/hooks/use-sidebar";
import { MOTION_TRANSITIONS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { NavItem } from "@/types/navigation";
import { BrandLogo } from "./brand-logo";
import { SidebarLogoutButton } from "./sidebar-logout-button";

interface SidebarNavLinkProps {
  item: NavItem;
  isActive: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  layoutScope?: string;
}

export function SidebarNavLink({
  item,
  isActive,
  collapsed,
  onNavigate,
  layoutScope = "desktop",
}: SidebarNavLinkProps) {
  const Icon = item.icon;

  const linkNode = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex min-h-[38px] items-center gap-3 rounded-lg px-3 py-2 text-[0.875rem] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-primary",
        collapsed && "justify-center px-2",
        isActive
          ? "text-white"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
      )}
    >
      {isActive ? (
        <motion.span
          layoutId={`sidebar-active-bg-${layoutScope}`}
          transition={MOTION_TRANSITIONS.base}
          className="absolute inset-0 rounded-lg bg-blue-primary shadow-[var(--shadow-xs)]"
          aria-hidden="true"
        />
      ) : null}
      <Icon
        className={cn(
          "relative z-10 h-4 w-4 shrink-0 transition-colors",
          isActive
            ? "text-white"
            : "text-sidebar-muted group-hover:text-white"
        )}
        aria-hidden="true"
      />
      {!collapsed ? (
        <span className="relative z-10 truncate">{item.title}</span>
      ) : null}
      {!collapsed && item.badge ? (
        <span
          className={cn(
            "relative z-10 ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold",
            isActive
              ? "bg-white/20 text-white"
              : "bg-sidebar-accent text-blue-light"
          )}
        >
          {item.badge}
        </span>
      ) : null}
    </Link>
  );

  if (!collapsed) return linkNode;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
      <TooltipContent side="right">{item.title}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Persistent dark navy desktop sidebar shell with SkillBridge blue active states.
 * Hidden below `lg` (1024px) where `MobileNav` takes over.
 */
export function AppSidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse } = useSidebar();

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex",
        isCollapsed
          ? "w-[var(--sidebar-width-collapsed)]"
          : "w-[var(--sidebar-width)]"
      )}
    >
      {/* Brand header */}
      <div
        className={cn(
          "flex h-[var(--topbar-height)] shrink-0 items-center border-b border-sidebar-border px-4",
          isCollapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        <BrandLogo
          tone="light"
          size="sm"
          collapsed={isCollapsed}
          href={ROUTES.dashboard}
        />
      </div>

      {/* Navigation sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SIDEBAR_NAV_SECTIONS.map((section) => (
          <div key={section.id} className="space-y-1">
            {!isCollapsed ? (
              <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-sidebar-muted">
                {section.label}
              </p>
            ) : (
              <div
                className="mx-auto my-2 h-px w-6 bg-sidebar-border"
                aria-hidden="true"
              />
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.id}>
                    <SidebarNavLink
                      item={item}
                      isActive={isActive}
                      collapsed={isCollapsed}
                      layoutScope="desktop"
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer items + logout + collapse toggle */}
      <div className="shrink-0 space-y-1 border-t border-sidebar-border p-3">
        {SIDEBAR_FOOTER_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <SidebarNavLink
              key={item.id}
              item={item}
              isActive={isActive}
              collapsed={isCollapsed}
              layoutScope="desktop"
            />
          );
        })}

        <SidebarLogoutButton collapsed={isCollapsed} />

        {isCollapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleCollapse}
                aria-label="Expand sidebar"
                aria-expanded={false}
                className="flex min-h-[38px] w-full items-center justify-center rounded-lg px-2 py-2 text-sm font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary cursor-pointer"
              >
                <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label="Collapse sidebar"
            aria-expanded={true}
            className="flex min-h-[38px] w-full items-center gap-3 rounded-lg px-3 py-2 text-[0.875rem] font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Collapse</span>
          </button>
        )}
      </div>
    </aside>
  );
}
