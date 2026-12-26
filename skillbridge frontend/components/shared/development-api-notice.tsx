import { Info } from "lucide-react";

import { IS_DEVELOPMENT } from "@/components/auth/auth-provider";

export function DevelopmentApiNotice() {
  if (!IS_DEVELOPMENT) return null;

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-lg border border-status-info-border bg-status-info-soft px-4 py-3 text-sm text-status-info"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        Development demo sign-in is frontend-only. Resume and skill changes
        require a valid backend-issued access token.
      </p>
    </div>
  );
}
