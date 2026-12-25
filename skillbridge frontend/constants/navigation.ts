import {
  LayoutDashboard,
  User,
  FileText,
  Sparkles,
  Compass,
  GitCompareArrows,
  Network,
  SlidersHorizontal,
  Map,
  Settings,
} from "lucide-react";

import type { NavSection } from "@/types/navigation";
import { APP_ROUTES } from "@/constants/routes";

/**
 * Centrally configured sidebar navigation for SkillBridge AI.
 * Add, reorder, or gate items here — sidebar, mobile drawer, and breadcrumbs
 * all consume this single source of truth.
 */
export const SIDEBAR_NAV_SECTIONS: NavSection[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        href: APP_ROUTES.dashboard,
        icon: LayoutDashboard,
        description: "Career intelligence summary and next actions.",
      },
      {
        id: "profile",
        title: "My Profile",
        href: APP_ROUTES.profile,
        icon: User,
        description: "Account details, goals, and career preferences.",
      },
    ],
  },
  {
    id: "discovery",
    label: "Skill Intelligence",
    items: [
      {
        id: "resume",
        title: "Resume",
        href: APP_ROUTES.resume,
        icon: FileText,
        description: "Resume parsing and automated skill extraction.",
      },
      {
        id: "skills",
        title: "My Skills",
        href: APP_ROUTES.skills,
        icon: Sparkles,
        description: "Extracted and self-reported skill inventory.",
      },
      {
        id: "careers",
        title: "Career Discovery",
        href: APP_ROUTES.careers,
        icon: Compass,
        description: "AI-ranked career recommendations based on your skills.",
      },
      {
        id: "skill-gap",
        title: "Skill Gap Analysis",
        href: APP_ROUTES.skillGap,
        icon: GitCompareArrows,
        description: "Minimum additional skill calculation and gap breakdown.",
      },
    ],
  },
  {
    id: "planning",
    label: "Transition Planning",
    items: [
      {
        id: "career-pathways",
        title: "Career Pathways",
        href: APP_ROUTES.careerPathways,
        icon: Network,
        description: "Interactive graph of reachable career transitions.",
      },
      {
        id: "simulator",
        title: "Career Simulator",
        href: APP_ROUTES.simulator,
        icon: SlidersHorizontal,
        description: "Simulate role transitions under different skill scenarios.",
      },
      {
        id: "roadmap",
        title: "Learning Roadmap",
        href: APP_ROUTES.roadmap,
        icon: Map,
        description: "Personalized milestone plan to close target skill gaps.",
      },
    ],
  },
];

export const SIDEBAR_FOOTER_ITEMS = [
  {
    id: "settings",
    title: "Settings",
    href: APP_ROUTES.settings,
    icon: Settings,
    description: "Application preferences, notifications, and privacy.",
  },
];

export const ALL_NAV_ITEMS = [
  ...SIDEBAR_NAV_SECTIONS.flatMap((section) => section.items),
  ...SIDEBAR_FOOTER_ITEMS,
];
