import Link from "next/link";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

interface BrandLogoProps {
  collapsed?: boolean;
  tone?: "dark" | "light";
  size?: "sm" | "md";
  href?: string;
  className?: string;
}

/**
 * SkillBridge AI geometric brand mark and wordmark.
 */
export function BrandLogo({
  collapsed = false,
  tone = "dark",
  size = "md",
  href = ROUTES.home,
  className,
}: BrandLogoProps) {
  const isLight = tone === "light";
  const isCompact = size === "sm";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      aria-label="SkillBridge AI home"
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl shadow-[var(--shadow-xs)]",
          isCompact ? "h-9 w-9" : "h-11 w-11",
          isLight
            ? "bg-blue-primary text-white"
            : "bg-navy-primary text-white"
        )}
        aria-hidden="true"
      >
        <svg
          width={isCompact ? "18" : "20"}
          height={isCompact ? "18" : "20"}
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
              "font-bold leading-tight tracking-tight",
              isCompact ? "text-base" : "text-lg",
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
              "text-[11px] font-medium leading-tight tracking-wide",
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
