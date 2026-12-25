import { apiConfig } from "@/config/api";
import type { ApiErrorPayload, ApiRequestOptions } from "@/types/api";
import { ApiError, normalizeApiError } from "./api-error";

type AccessTokenProvider = () => string | null;

let tokenProvider: AccessTokenProvider | null = null;

/**
 * Registers a token getter once authentication is wired up in a later phase.
 * Avoids coupling the HTTP client to a specific auth storage mechanism.
 */
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  tokenProvider = provider;
}

function buildUrl(
  path: string,
  params?: ApiRequestOptions["params"]
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${apiConfig.baseUrl}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    params,
    body,
    headers,
    timeoutMs = apiConfig.timeoutMs,
    requiresAuth = true,
    signal,
    ...rest
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const forwardAbort = () => controller.abort();
  signal?.addEventListener("abort", forwardAbort);

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const resolvedHeaders = new Headers(
    isFormData
      ? { Accept: apiConfig.defaultHeaders.Accept }
      : apiConfig.defaultHeaders
  );

  if (headers) {
    new Headers(headers).forEach((value, key) => {
      resolvedHeaders.set(key, value);
    });
  }

  if (requiresAuth && tokenProvider) {
    const token = tokenProvider();
    if (token) {
      resolvedHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(buildUrl(path, params), {
      method,
      headers: resolvedHeaders,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      credentials: apiConfig.withCredentials ? "include" : "same-origin",
      signal: controller.signal,
      ...rest,
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json().catch(() => undefined) : undefined;

    if (!response.ok) {
      throw ApiError.fromPayload(
        response.status,
        payload as Partial<ApiErrorPayload> | undefined
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return payload as T;
  } catch (error) {
    throw normalizeApiError(error);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", forwardAbort);
  }
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return request<T>("GET", path, options);
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    return request<T>("POST", path, { ...options, body });
  },
  put<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    return request<T>("PUT", path, { ...options, body });
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    return request<T>("PATCH", path, { ...options, body });
  },
  delete<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return request<T>("DELETE", path, options);
  },
};
