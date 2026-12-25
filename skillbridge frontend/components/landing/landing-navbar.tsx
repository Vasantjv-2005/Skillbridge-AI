"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/brand-logo";

export function LandingNavbar() {
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Features", href: "#features" },
    { label: "Career Pathways", href: "#career-pathways-preview" },
    { label: "About", href: "#why-skillbridge" },
  ];

  return (
    <>
      <nav
        className={cn(
          "sticky top-0 z-50 h-20 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-blur]:bg-card/80"
        )}
      >
        <div className="mx-auto h-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid h-full grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex min-w-0 items-center">
              <BrandLogo className="shrink-0" />
            </div>

            <div className="hidden items-center justify-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-base font-medium text-text-secondary transition-colors hover:text-navy-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3">
              <Button
                asChild
                size="default"
                variant="outline"
                className="hidden h-11 px-5 sm:inline-flex"
              >
                <Link href={ROUTES.login}>Log In</Link>
              </Button>
              <Button
                asChild
                size="default"
                className="hidden h-11 px-5 sm:inline-flex"
              >
                <Link href={ROUTES.register}>Get Started</Link>
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-text-primary lg:hidden"
                onClick={() => setIsOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu dialog */}
      <div
        className={cn(
          "fixed inset-0 z-[60] overflow-hidden lg:hidden",
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div
          className={cn(
            "fixed inset-0 bg-navy-primary/60 backdrop-blur-sm transition-opacity duration-300",
            isOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
        <div
          className={cn(
            "fixed inset-y-0 right-0 z-[70] w-full max-w-xs bg-card border-l border-border shadow-xl flex flex-col",
            isOpen ? "translate-x-0" : "translate-x-full",
            "transition-transform duration-300 ease-out"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <span className="text-sm font-semibold text-text-primary">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-md p-2 text-text-muted hover:bg-muted hover:text-text-primary transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-text-secondary hover:bg-blue-soft hover:text-navy-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-border p-5 space-y-3">
            <Button
              asChild
              variant="outline"
              className="h-11 w-full"
              onClick={() => setIsOpen(false)}
            >
              <Link href={ROUTES.login}>Log In</Link>
            </Button>
            <Button asChild className="h-11 w-full">
              <Link href={ROUTES.register}>Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

LandingNavbar.displayName = "LandingNavbar";