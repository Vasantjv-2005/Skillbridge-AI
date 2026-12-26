import { NextResponse } from "next/server";
import { z } from "zod";

import { apiConfig } from "@/config/api";
import { REFRESH_TOKEN_COOKIE } from "@/constants/auth";
import type { AuthSession, AuthUser, BackendAuthTokens } from "@/types/auth";

const authUserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["user", "admin"]),
  status: z.enum(["active", "inactive", "suspended", "pending_verification"]),
  is_email_verified: z.boolean(),
});

const tokenEnvelopeSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    access_token: z.string().min(1),
    refresh_token: z.string().min(1),
    token_type: z.literal("bearer"),
    expires_in: z.number().int().positive(),
    user: authUserSchema,
  }),
});

const errorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
  request_id: z.string().nullable().optional(),
});

export interface BackendResult {
  status: number;
  payload: unknown;
}

export async function requestAuthBackend(
  path: string,
  options: {
    method: "GET" | "POST";
    body?: unknown;
    accessToken?: string;
  }
): Promise<BackendResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), apiConfig.timeoutMs);
  const headers = new Headers({ Accept: "application/json" });

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (options.accessToken) {
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  }

  try {
    const response = await fetch(`${apiConfig.baseUrl}${path}`, {
      method: options.method,
      headers,
      body:
        options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
      cache: "no-store",
      signal: controller.signal,
    });

    let payload: unknown;
    const responseText = await response.text();
    if (responseText) {
      try {
        payload = JSON.parse(responseText) as unknown;
      } catch {
        return {
          status: 502,
          payload: failurePayload(
            "INVALID_BACKEND_RESPONSE",
            "The authentication service returned an invalid response."
          ),
        };
      }
    }

    return { status: response.status, payload };
  } catch (error) {
    if (controller.signal.aborted) {
      return {
        status: 504,
        payload: failurePayload(
          "AUTH_REQUEST_TIMEOUT",
          "The authentication service timed out. Please try again."
        ),
      };
    }
    if (error instanceof TypeError) {
      return {
        status: 503,
        payload: failurePayload(
          "AUTH_SERVICE_UNAVAILABLE",
          "Unable to reach the authentication service. Please try again later."
        ),
      };
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function parseBackendTokens(
  payload: unknown
): { message: string; tokens: BackendAuthTokens } | null {
  const parsed = tokenEnvelopeSchema.safeParse(payload);
  if (!parsed.success) return null;
  return {
    message: parsed.data.message,
    tokens: parsed.data.data,
  };
}

export function toAuthSession(tokens: BackendAuthTokens): AuthSession {
  return {
    accessToken: tokens.access_token,
    expiresIn: tokens.expires_in,
    user: tokens.user,
  };
}

export function backendErrorResponse(result: BackendResult): NextResponse {
  const parsed = errorEnvelopeSchema.safeParse(result.payload);
  if (parsed.success) {
    return NextResponse.json(parsed.data, { status: result.status });
  }
  return failureResponse(
    result.status >= 400 ? result.status : 502,
    "AUTH_SERVICE_ERROR",
    "The authentication service could not complete the request."
  );
}

export function failurePayload(code: string, message: string, details?: unknown) {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details === undefined ? {} : { details }),
    },
    request_id: null,
  };
}

export function failureResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown
): NextResponse {
  return NextResponse.json(failurePayload(code, message, details), { status });
}

export function validationFailure(
  issues: readonly z.ZodIssue[]
): NextResponse {
  return failureResponse(
    422,
    "VALIDATION_ERROR",
    "One or more request fields failed validation.",
    issues.map((issue) => ({
      field: ["body", ...issue.path.map(String)].join("."),
      message: issue.message,
      type: issue.code,
    }))
  );
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === null || origin === new URL(request.url).origin;
}

export function setRefreshCookie(
  response: NextResponse,
  refreshToken: string
): void {
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export function clearRefreshCookie(response: NextResponse): void {
  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function isAuthUser(value: unknown): value is AuthUser {
  return authUserSchema.safeParse(value).success;
}
