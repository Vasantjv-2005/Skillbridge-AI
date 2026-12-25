"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28 lg:py-36 bg-navy-primary">
      {/* Decorative background */}
      <div
        className="absolute inset-0 bg-navy-primary -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-blue-primary/20 blur-[120px] -z-10"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-light/50 bg-blue-primary/10 px-3 py-1 text-xs font-medium text-blue-light">
            Ready to get started?
          </div>

          <h2 className="mt-4 text-[2rem] font-semibold leading-[1.2] tracking-tight text-white sm:text-[2.5rem]">
            Your Next Career Chapter Starts With Your Skills.
          </h2>

          <p className="mt-6 text-base text-slate-200 leading-relaxed max-w-xl mx-auto">
            Start understanding your skills, exploring career opportunities, and
            planning your next move.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="flex-1 sm:flex-auto bg-white text-navy-primary hover:bg-blue-light">
              <Link href={ROUTES.register}>
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="flex-1 sm:flex-auto text-white border-white/30 hover:bg-white/10"
            >
              <Link href="#features">Explore Features</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

FinalCTA.displayName = "FinalCTA";
