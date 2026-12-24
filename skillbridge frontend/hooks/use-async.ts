"use client";

import * as React from "react";
import { normalizeApiError } from "@/lib/api-error";
import type { AsyncState } from "@/types/common";

/**
 * Standard loading/error/success state convention for future API calls.
 */
export function useAsync<T>() {
  const [state, setState] = React.useState<AsyncState<T>>({
    data: null,
    status: "idle",
    error: null,
  });

  const execute = React.useCallback(async (promise: Promise<T>) => {
    setState({ data: null, status: "loading", error: null });
    try {
      const data = await promise;
      setState({ data, status: "success", error: null });
      return data;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setState({ data: null, status: "error", error: normalized.message });
      throw normalized;
    }
  }, []);

  const reset = React.useCallback(() => {
    setState({ data: null, status: "idle", error: null });
  }, []);

  return {
    ...state,
    isIdle: state.status === "idle",
    isLoading: state.status === "loading",
    isSuccess: state.status === "success",
    isError: state.status === "error",
    execute,
    reset,
  };
}
