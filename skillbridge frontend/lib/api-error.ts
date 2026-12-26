import type { ApiErrorPayload } from "@/types/api";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly requestId?: string;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    details?: unknown;
    requestId?: string;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code ?? "API_ERROR";
    this.details = params.details;
    this.requestId = params.requestId;
  }

  static fromPayload(status: number, payload?: unknown) {
    const envelope =
      typeof payload === "object" && payload !== null
        ? (payload as ApiErrorPayload)
        : undefined;
    const backendError = envelope?.error;

    return new ApiError({
      status,
      code: backendError?.code ?? envelope?.code ?? `HTTP_${status}`,
      message:
        backendError?.message ??
        envelope?.message ??
        getDefaultErrorMessageForStatus(status),
      details: backendError?.details ?? envelope?.details,
      requestId: envelope?.request_id ?? envelope?.requestId ?? undefined,
    });
  }
}

export function getDefaultErrorMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "The request could not be processed. Please review your input.";
    case 401:
      return "Authentication is required. Please sign in to continue.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 408:
      return "The request timed out. Please try again.";
    case 409:
      return "This request conflicts with existing data.";
    case 422:
      return "Some submitted fields are invalid. Please review and try again.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return "A server error occurred. Please try again shortly.";
      }
      return "An unexpected error occurred. Please try again.";
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError({
      status: 408,
      code: "REQUEST_TIMEOUT",
      message: "The request timed out. Please check your connection and retry.",
    });
  }

  if (error instanceof TypeError) {
    return new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message:
        "Unable to reach the server. Please verify the API service is available.",
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: error.message,
    });
  }

  return new ApiError({
    status: 0,
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred.",
  });
}
