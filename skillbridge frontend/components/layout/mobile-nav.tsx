"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import {
  SIDEBAR_FOOTER_ITEMS,
  SIDEBAR_NAV_SECTIONS,
} from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useSidebar } from "@/hooks/use-sidebar";
import { BrandLogo } from "./brand-logo";
import { SidebarNavLink } from "./app-sidebar";
import { SidebarLogoutButton } from "./sidebar-logout-button";

/**
 * Responsive slide-over navigation drawer for tablet and mobile (< 1024px).
 */
export function MobileNav() {
  const pathname = usePathname();
  const { isMobileOpen, setMobileOpen, closeMobile } = useSidebar();

  return (
    <DialogPrimitive.Root open={isMobileOpen} onOpenChange={setMobileOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-navy-primary/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 lg:hidden" />
        <DialogPrimitive.Content
          aria-label="Mobile navigation menu"
          className="fixed inset-y-0 left-0 z-[var(--z-modal)] flex w-[min(18.5rem,86vw)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-[var(--shadow-lg)] transition-transform duration-200 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left lg:hidden"
        >
          <DialogPrimitive.Title className="sr-only">
            Navigation Menu
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Navigate between SkillBridge AI modules.
          </DialogPrimitive.Description>

          <div className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between border-b border-sidebar-border px-4">
            <BrandLogo tone="light" size="sm" href={ROUTES.dashboard} />
            <DialogPrimitive.Close
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {SIDEBAR_NAV_SECTIONS.map((section) => (
              <div key={section.id} className="space-y-1">
                <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-sidebar-muted">
                  {section.label}
                </p>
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
                          collapsed={false}
                          onNavigate={closeMobile}
                          layoutScope="mobile"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="shrink-0 space-y-1 border-t border-sidebar-border p-3">
            {SIDEBAR_FOOTER_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <SidebarNavLink
                  key={item.id}
                  item={item}
                  isActive={isActive}
                  collapsed={false}
                  onNavigate={closeMobile}
                  layoutScope="mobile"
                />
              );
            })}
            <SidebarLogoutButton onBeforeRedirect={closeMobile} />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
