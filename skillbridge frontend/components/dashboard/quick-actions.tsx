import * as React from "react";
import { User, FileText, Compass, Sparkles, Network, Map, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";

interface QuickAction {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  description: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
  className?: string;
}

/**
 * Functional navigation shortcuts for the dashboard.
 */
export function QuickActions({
  actions,
  className,
}: QuickActionsProps) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardContent>
        <p className="type-caption text-text-secondary mb-4">Quick Actions</p>

        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const isActive = pathname === action.href || pathname.startsWith(`${action.href}/`);
            const ActionIcon = action.icon;

            return (
              <Button
                key={action.id}
                type="button"
                variant="outline"
                size="sm"
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  isActive ? "bg-primary text-primary-foreground" : ""
                )}
                onClick={() => router.push(action.href)}
                disabled={isActive}
                aria-disabled={isActive}
                aria-current={isActive ? "page" : undefined}
              >
                <ActionIcon aria-hidden="true" /> <span>{action.label}</span>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

/* Quick action definitions — kept here for discoverability */
export const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  {
    id: "manage-profile",
    label: "Manage Profile",
    href: "/profile",
    icon: User,
    description: "Update personal and career information",
  },
  {
    id: "upload-resume",
    label: "Upload Resume",
    href: "/resume",
    icon: FileText,
    description: "Upload or update your resume",
  },
  {
    id: "explore-careers",
    label: "Explore Careers",
    href: "/careers",
    icon: Compass,
    description: "Browse career recommendations",
  },
  {
    id: "view-skills",
    label: "View Skills",
    href: "/skills",
    icon: Sparkles,
    description: "Review your skill inventory",
  },
  {
    id: "career-pathways",
    label: "Career Pathways",
    href: "/career-pathways",
    icon: Network,
    description: "View reachable career transitions",
  },
  {
    id: "career-simulator",
    label: "Career Simulator",
    href: "/career-simulator",
    icon: SlidersHorizontal,
    description: "Simulate career transition readiness and timelines",
  },
  {
    id: "learning-roadmap",
    label: "Learning Roadmap",
    href: "/learning-roadmap",
    icon: Map,
    description: "Follow personalized milestone plan",
  },
];