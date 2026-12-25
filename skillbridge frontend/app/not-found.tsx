import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg">
        <EmptyState
          icon={FileQuestion}
          title="Page not found"
          description="The route you requested does not exist in this workspace."
          action={
            <Button asChild variant="default">
              <Link href={ROUTES.home}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to home
              </Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
