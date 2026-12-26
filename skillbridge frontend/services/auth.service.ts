import { apiClient } from "@/lib/api-client";
import { ApiError, normalizeApiError } from "@/lib/api-error";
import type { ApiResponse } from "@/types/api";
import type { AuthSession, AuthUser } from "@/types/auth";
import { API_ENDPOINTS } from "./api-endpoints";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

interface RegistrationResult {
  user: AuthUser;
}

async function requestAuth<T>(
  path: string,
  init: RequestInit
): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (error) {
    throw normalizeApiError(error);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw ApiError.fromPayload(response.status);
    }
    throw new ApiError({
      status: 502,
      code: "INVALID_AUTH_RESPONSE",
      message: "The authentication service returned an invalid response.",
    });
  }

  if (!response.ok) {
    throw ApiError.fromPayload(response.status, payload);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    payload.success !== true
  ) {
    throw ApiError.fromPayload(502, payload);
  }

  return payload as ApiResponse<T>;
}

function jsonRequest(body?: unknown): RequestInit {
  return {
    method: "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}

export const authService = {
  login(payload: LoginPayload) {
    return requestAuth<AuthSession>("/api/auth/login", jsonRequest(payload));
  },
  register(payload: RegisterPayload) {
    return requestAuth<RegistrationResult>(
      "/api/auth/register",
      jsonRequest(payload)
    );
  },
  refresh() {
    return requestAuth<AuthSession>("/api/auth/refresh", jsonRequest());
  },
  getCurrentUser(accessToken?: string) {
    const safeToken =
      accessToken && !accessToken.startsWith("demo-token")
        ? accessToken
        : undefined;
    return apiClient.get<ApiResponse<AuthUser>>(API_ENDPOINTS.auth.me, {
      headers: safeToken
        ? { Authorization: `Bearer ${safeToken}` }
        : undefined,
    });
  },
  logout(accessToken: string) {
    if (accessToken.startsWith("demo-token")) {
      return Promise.resolve({
        success: true,
        data: { message: "Signed out of development demo session." },
      } as ApiResponse<{ message: string }>);
    }
    return requestAuth<{ message: string }>(
      "/api/auth/logout",
      jsonRequestWithAuth(accessToken)
    );
  },
};

function jsonRequestWithAuth(accessToken: string): RequestInit {
  return {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  };
}
