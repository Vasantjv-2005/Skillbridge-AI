import Link from "next/link";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

interface BrandLogoProps {
  collapsed?: boolean;
  tone?: "dark" | "light";
  href?: string;
  className?: string;
}

/**
 * SkillBridge AI geometric brand mark and wordmark.
 * tone="light" is intended for dark navy surfaces (e.g., sidebar).
 * tone="dark" is intended for white/neutral surfaces (e.g., auth/public header).
 */
export function BrandLogo({
  collapsed = false,
  tone = "dark",
  href = ROUTES.home,
  className,
}: BrandLogoProps) {
  const isLight = tone === "light";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      aria-label="SkillBridge AI home"
    >
      <span
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
          isLight
            ? "bg-blue-primary text-white"
            : "bg-navy-primary text-white"
        )}
        aria-hidden="true"
      >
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
      {!collapsed ? (
        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              "text-lg font-bold leading-tight tracking-tight",
              isLight ? "text-white" : "text-navy-primary"
            )}
          >
            SkillBridge{" "}
            <span
              className={cn(
                "font-bold",
                isLight ? "text-blue-light" : "text-blue-primary"
              )}
            >
              AI
            </span>
          </span>
          <span
            className={cn(
              "mt-0.5 text-xs font-medium leading-tight tracking-wide",
              isLight ? "text-sidebar-muted" : "text-text-muted"
            )}
          >
            Career Intelligence
          </span>
        </span>
      ) : null}
    </Link>
  );
}
