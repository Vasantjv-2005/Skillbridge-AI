import { apiConfig } from "@/config/api";
import type { ApiRequestOptions } from "@/types/api";
import { ApiError, normalizeApiError } from "./api-error";

type AccessTokenProvider = () => string | null;
type UnauthorizedHandler = () => Promise<boolean>;

let tokenProvider: AccessTokenProvider | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

function isDemoBearerHeader(value: string | null): boolean {
  return value !== null && /^Bearer\s+demo-token/i.test(value.trim());
}

function isDemoToken(token: string | null | undefined): boolean {
  return typeof token === "string" && token.trim().startsWith("demo-token");
}

function sendWithUploadProgress(
  method: string,
  url: string,
  body: FormData,
  headers: Headers,
  signal: AbortSignal,
  onUploadProgress: (percentage: number) => void
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.withCredentials = apiConfig.withCredentials;
    headers.forEach((value, key) => xhr.setRequestHeader(key, value));

    const cleanup = () => signal.removeEventListener("abort", abortRequest);
    const abortRequest = () => xhr.abort();

    signal.addEventListener("abort", abortRequest, { once: true });
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      cleanup();
      if (xhr.status === 0) {
        reject(new TypeError("The upload request could not reach the server."));
        return;
      }

      const responseHeaders = new Headers();
      for (const line of xhr.getAllResponseHeaders().trim().split(/[\r\n]+/)) {
        const separator = line.indexOf(":");
        if (separator > 0) {
          responseHeaders.append(
            line.slice(0, separator).trim(),
            line.slice(separator + 1).trim()
          );
        }
      }
      const emptyBodyStatus = [204, 205, 304].includes(xhr.status);
      resolve(
        new Response(emptyBodyStatus ? null : xhr.responseText, {
          status: xhr.status,
          statusText: xhr.statusText,
          headers: responseHeaders,
        })
      );
    };
    xhr.onerror = () => {
      cleanup();
      reject(new TypeError("The upload request could not reach the server."));
    };
    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("The upload request was aborted.", "AbortError"));
    };

    try {
      xhr.send(body);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

/**
 * Registers a token getter once authentication is wired up in a later phase.
 * Avoids coupling the HTTP client to a specific auth storage mechanism.
 */
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  tokenProvider = provider;
}

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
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
    onUploadProgress,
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

  if (isDemoBearerHeader(resolvedHeaders.get("Authorization"))) {
    resolvedHeaders.delete("Authorization");
  }

  if (requiresAuth && tokenProvider) {
    const token = tokenProvider();
    if (token && !isDemoToken(token)) {
      resolvedHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  try {
    const url = buildUrl(path, params);
    const requestBody = isFormData
      ? (body as FormData)
      : body !== undefined
        ? JSON.stringify(body)
        : undefined;
    const requestOptions: RequestInit = {
      method,
      body: requestBody,
      credentials: apiConfig.withCredentials ? "include" : "same-origin",
      signal: controller.signal,
      ...rest,
    };
    let requestHeaders = resolvedHeaders;
    const sendRequest = (headersToSend: Headers) => {
      if (
        isFormData &&
        body instanceof FormData &&
        onUploadProgress &&
        typeof XMLHttpRequest !== "undefined"
      ) {
        return sendWithUploadProgress(
          method,
          url,
          body,
          headersToSend,
          controller.signal,
          onUploadProgress
        );
      }

      return fetch(url, {
        ...requestOptions,
        headers: headersToSend,
      });
    };
    let response = await sendRequest(requestHeaders);

    if (response.status === 401 && requiresAuth && unauthorizedHandler) {
      const refreshed = await unauthorizedHandler();
      if (refreshed) {
        requestHeaders = new Headers(resolvedHeaders);
        const refreshedToken = tokenProvider?.();
        if (refreshedToken && !isDemoToken(refreshedToken)) {
          requestHeaders.set("Authorization", `Bearer ${refreshedToken}`);
        }
        response = await sendRequest(requestHeaders);
      }
    }

    let payload: unknown;
    const responseText = await response.text();
    if (responseText) {
      try {
        payload = JSON.parse(responseText) as unknown;
      } catch {
        if (response.ok) {
          throw new ApiError({
            status: 502,
            code: "INVALID_API_RESPONSE",
            message: "The server returned an invalid response.",
          });
        }
      }
    }

    if (!response.ok) {
      throw ApiError.fromPayload(response.status, payload);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (payload === undefined) {
      throw new ApiError({
        status: 502,
        code: "EMPTY_API_RESPONSE",
        message: "The server returned an empty response.",
      });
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
