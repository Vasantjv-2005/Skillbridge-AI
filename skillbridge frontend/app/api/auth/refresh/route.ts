import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { REFRESH_TOKEN_COOKIE } from "@/constants/auth";
import { API_ENDPOINTS } from "@/services/api-endpoints";
import {
  backendErrorResponse,
  clearRefreshCookie,
  failureResponse,
  isSameOriginRequest,
  parseBackendTokens,
  requestAuthBackend,
  setRefreshCookie,
  toAuthSession,
} from "@/lib/server/auth-backend";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return failureResponse(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed.");
  }

  const refreshToken = (await cookies()).get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken) {
    return failureResponse(401, "AUTHENTICATION_REQUIRED", "Please sign in to continue.");
  }

  const result = await requestAuthBackend(API_ENDPOINTS.auth.refresh, {
    method: "POST",
    body: { refresh_token: refreshToken },
  });

  if (result.status < 200 || result.status >= 300) {
    const response = backendErrorResponse(result);
    if (result.status === 401) clearRefreshCookie(response);
    return response;
  }

  const responseData = parseBackendTokens(result.payload);
  if (!responseData) {
    return failureResponse(
      502,
      "INVALID_AUTH_RESPONSE",
      "The authentication service returned an invalid refresh response."
    );
  }

  const response = NextResponse.json({
    success: true,
    message: responseData.message,
    data: toAuthSession(responseData.tokens),
  });
  setRefreshCookie(response, responseData.tokens.refresh_token);
  return response;
}
