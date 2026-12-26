import * as React from "react";
import Link from "next/link";
import { Compass, Map } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CareerInterest {
  title: string;
  description: string;
}

interface CareerInterestsProps {
  selectedInterests: CareerInterest[];
  onNavigateToCareers?: () => void;
  className?: string;
}

/**
 * Selected career interests displayed in attractive cards/badges.
 */
export function CareerInterests({
  selectedInterests,
  onNavigateToCareers,
  className,
}: CareerInterestsProps) {
  return (
    <Card className={cn("p-6 sm:p-8", className)}>
      <CardHeader className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
            Career Interests
          </CardTitle>
        </div>
        {onNavigateToCareers ? (
          <Button type="button" variant="outline" size="sm" onClick={onNavigateToCareers}>
            View All
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-3">
        {selectedInterests.length === 0 ? (
          <div className="text-center py-8">
            <Compass className="h-12 w-12 mx-auto mb-4 text-muted" aria-hidden="true" />
            <h3 className="type-body-sm font-medium text-text-secondary">No interests selected</h3>
            <p className="type-caption text-text-muted">Select your career interests to get personalized recommendations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {selectedInterests.map((interest) => (
              <Badge
                key={interest.title}
                variant="secondary"
                className="flex flex-col items-center py-2 rounded-md border border-blue-soft bg-blue-soft/20 text-navy-primary"
              >
                <span className="text-sm font-medium">{interest.title}</span>
                <span className="type-caption text-blue-secondary truncate max-w-xs">{interest.description}</span>
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardContent className="mt-6 border-t border-border pt-6">
        <Link
          href="/careers"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary hover:text-primary/90 transition-colors"
          aria-label="Explore careers matching your interests"
        >
          <Map className="h-4 w-4" aria-hidden="true" />
          Explore Careers Matching Your Interests
        </Link>
      </CardContent>
    </Card>
  );
}