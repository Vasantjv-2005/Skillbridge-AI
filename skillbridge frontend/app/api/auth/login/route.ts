import { NextResponse } from "next/server";

import { loginSchema } from "@/features/auth/schemas/auth.schema";
import { API_ENDPOINTS } from "@/services/api-endpoints";
import {
  backendErrorResponse,
  failureResponse,
  isSameOriginRequest,
  parseBackendTokens,
  requestAuthBackend,
  setRefreshCookie,
  toAuthSession,
  validationFailure,
} from "@/lib/server/auth-backend";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return failureResponse(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failureResponse(400, "INVALID_JSON", "The request body must be valid JSON.");
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return validationFailure(parsed.error.issues);

  const result = await requestAuthBackend(API_ENDPOINTS.auth.login, {
    method: "POST",
    body: parsed.data,
  });

  if (result.status < 200 || result.status >= 300) {
    return backendErrorResponse(result);
  }

  const responseData = parseBackendTokens(result.payload);
  if (!responseData) {
    return failureResponse(
      502,
      "INVALID_AUTH_RESPONSE",
      "The authentication service returned an invalid sign-in response."
    );
  }

  const response = NextResponse.json(
    {
      success: true,
      message: responseData.message,
      data: toAuthSession(responseData.tokens),
    },
    { status: result.status }
  );
  setRefreshCookie(response, responseData.tokens.refresh_token);
  return response;
}
