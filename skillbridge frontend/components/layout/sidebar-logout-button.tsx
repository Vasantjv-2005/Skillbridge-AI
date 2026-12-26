"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

interface SidebarLogoutButtonProps {
  collapsed?: boolean;
  onBeforeRedirect?: () => void;
}

/**
 * Reusable Logout button for the dark navy sidebar and mobile drawer.
 * Prompts for confirmation before clearing session state and redirecting to `/login`.
 */
export function SidebarLogoutButton({
  collapsed = false,
  onBeforeRedirect,
}: SidebarLogoutButtonProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);

  const handleConfirmLogout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      setConfirmOpen(false);
      onBeforeRedirect?.();
      router.replace(ROUTES.login);
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Sign out could not be completed. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const buttonNode = (
    <button
      type="button"
      onClick={() => {
        setLogoutError(null);
        setConfirmOpen(true);
      }}
      aria-label="Log out"
      className={cn(
        "group flex min-h-[38px] w-full items-center gap-3 rounded-lg px-3 py-2 text-[0.875rem] font-medium text-sidebar-foreground/85 transition-colors duration-150 hover:bg-red-500/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary cursor-pointer",
        collapsed && "justify-center px-2"
      )}
    >
      <LogOut
        className="h-4 w-4 shrink-0 text-red-300 transition-colors group-hover:text-red-200"
        aria-hidden="true"
      />
      {!collapsed ? <span className="truncate">Logout</span> : null}
    </button>
  );

  return (
    <>
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>{buttonNode}</TooltipTrigger>
          <TooltipContent side="right">Logout</TooltipContent>
        </Tooltip>
      ) : (
        buttonNode
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!isLoggingOut) {
            setConfirmOpen(open);
            if (!open) setLogoutError(null);
          }
        }}
        title="Sign out of SkillBridge AI?"
        description={
          logoutError
            ? logoutError
            : "This will end your current session and return you to the sign-in page."
        }
        confirmLabel="Logout"
        cancelLabel="Cancel"
        variant="destructive"
        loading={isLoggingOut}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
