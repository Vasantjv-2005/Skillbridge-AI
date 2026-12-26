import {
  Bookmark,
  Compass,
  FileText,
  GitCompareArrows,
  LayoutDashboard,
  Map,
  Network,
  Settings,
  SlidersHorizontal,
  Sparkles,
  User,
} from "lucide-react";

import type { NavSection } from "@/types/navigation";
import { APP_ROUTES } from "@/constants/routes";

/**
 * Centrally configured sidebar navigation for SkillBridge AI.
 * Sidebar, mobile drawer, and topbar breadcrumbs consume this single source of truth.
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
    ],
  },
  {
    id: "career-discovery",
    label: "Career Discovery",
    items: [
      {
        id: "careers",
        title: "Explore Careers",
        href: APP_ROUTES.careers,
        icon: Compass,
        description: "Browse and compare career opportunities.",
      },
      {
        id: "saved-careers",
        title: "Saved Careers",
        href: APP_ROUTES.savedCareers,
        icon: Bookmark,
        description: "Review your bookmarked target careers.",
      },
    ],
  },
  {
    id: "career-planning",
    label: "Career Planning",
    items: [
      {
        id: "skill-gap",
        title: "Skill Gap Analysis",
        href: APP_ROUTES.skillGap,
        icon: GitCompareArrows,
        description: "Compare current skills against target career requirements.",
      },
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
        href: APP_ROUTES.careerSimulator,
        icon: SlidersHorizontal,
        description: "Simulate role transitions, timelines, and budgets.",
      },
    ],
  },
  {
    id: "learning",
    label: "Learning",
    items: [
      {
        id: "roadmap",
        title: "Learning Roadmap",
        href: APP_ROUTES.learningRoadmap,
        icon: Map,
        description: "Minimum additional skills and phased learning plan.",
      },
    ],
  },
  {
    id: "my-workspace",
    label: "My Workspace",
    items: [
      {
        id: "profile",
        title: "My Profile",
        href: APP_ROUTES.profile,
        icon: User,
        description: "Account details, goals, and career preferences.",
      },
      {
        id: "resume",
        title: "Resume",
        href: APP_ROUTES.resume,
        icon: FileText,
        description: "Resume upload and skill extraction status.",
      },
      {
        id: "skills",
        title: "My Skills",
        href: APP_ROUTES.skills,
        icon: Sparkles,
        description: "Extracted and self-reported skill inventory.",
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
    description: "Application preferences and display controls.",
  },
];

export const ALL_NAV_ITEMS = [
  ...SIDEBAR_NAV_SECTIONS.flatMap((section) => section.items),
  ...SIDEBAR_FOOTER_ITEMS,
];
