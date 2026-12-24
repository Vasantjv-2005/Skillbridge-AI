"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "./input";

export interface SearchInputProps
  extends Omit<React.ComponentPropsWithoutRef<"input">, "type"> {
  onClear?: () => void;
  containerClassName?: string;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    { className, containerClassName, value, onClear, disabled, ...props },
    ref
  ) => {
    const hasValue =
      value !== undefined && value !== null && String(value).length > 0;

    return (
      <div className={cn("relative w-full", containerClassName)}>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <Input
          ref={ref}
          type="search"
          value={value}
          disabled={disabled}
          className={cn(
            "pl-9 [&::-webkit-search-cancel-button]:hidden",
            hasValue && onClear && "pr-9",
            className
          )}
          {...props}
        />
        {hasValue && onClear && !disabled ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  }
);
SearchInput.displayName = "SearchInput";

export { SearchInput };
