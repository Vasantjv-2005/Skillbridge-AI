"use client";

import * as React from "react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

const PRODUCT_LINKS = [
  { label: "Career Discovery", href: ROUTES.careers },
  { label: "Skill Gap Analysis", href: ROUTES.skillGap },
  { label: "Career Pathways", href: ROUTES.careerPathways },
  { label: "Career Simulator", href: ROUTES.careerSimulator },
  { label: "Learning Roadmap", href: ROUTES.learningRoadmap },
];

const ACCOUNT_LINKS = [
  { label: "Log In", href: ROUTES.login },
  { label: "Register", href: ROUTES.register },
];

const COMPANY_LINKS = [
  { label: "About", href: "#why-skillbridge" },
  { label: "Contact", href: "#faq" },
];

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-12 md:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 md:gap-12">
            <div className="col-span-2 lg:col-span-1">
              <Link
                href={ROUTES.home}
                className="flex items-center gap-2 mb-6 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <span className="text-sm font-semibold tracking-tight text-navy-primary">
                  SkillBridge{" "}
                  <span className="font-bold text-blue-primary">AI</span>
                </span>
              </Link>
              <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
                Intelligent Skill-to-Career Discovery and Transition Platform.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-6">
                Product
              </h3>
              <ul className="space-y-3">
                {PRODUCT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-secondary transition-colors hover:text-navy-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-6">
                Account
              </h3>
              <ul className="space-y-3">
                {ACCOUNT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-secondary transition-colors hover:text-navy-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-6">
                Company
              </h3>
              <ul className="space-y-3">
                {COMPANY_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-secondary transition-colors hover:text-navy-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 sm:mt-16 border-t border-border pt-8 sm:pt-12">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <p className="text-sm text-text-muted">
                &copy; {currentYear} SkillBridge AI. All rights reserved.
              </p>
              <div className="flex items-center gap-6">
                <Link
                  href="#faq"
                  className="text-sm text-text-muted transition-colors hover:text-navy-primary"
                >
                  FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

LandingFooter.displayName = "LandingFooter";
