import type {
  FieldPath,
  FieldValues,
  UseFormSetError,
} from "react-hook-form";

import { ApiError } from "@/lib/api-error";

export function applyApiFieldErrors<T extends FieldValues>(
  error: ApiError,
  fieldMap: Partial<Record<string, FieldPath<T>>>,
  setError: UseFormSetError<T>
): boolean {
  if (!Array.isArray(error.details)) return false;

  let applied = false;
  for (const detail of error.details) {
    if (typeof detail !== "object" || detail === null) continue;
    if (!("field" in detail) || !("message" in detail)) continue;
    if (typeof detail.field !== "string" || typeof detail.message !== "string") {
      continue;
    }

    const backendField = detail.field.split(".").pop() ?? "";
    const formField = fieldMap[backendField];
    if (!formField) continue;

    setError(formField, { type: "server", message: detail.message });
    applied = true;
  }

  return applied;
}
