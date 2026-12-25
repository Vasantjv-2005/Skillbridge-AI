/**
 * Standardized API envelope and error contracts for backend integration.
 * Update shapes here once the backend API specification is finalized.
 */

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    requestId?: string;
    timestamp?: string;
  };
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Record<string, string[] | string>;
  requestId?: string;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  timeoutMs?: number;
  requiresAuth?: boolean;
}
