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
} from "@/lib/server/auth-backend";

async function refreshAccessToken(refreshToken: string) {
  return requestAuthBackend(API_ENDPOINTS.auth.refresh, {
    method: "POST",
    body: { refresh_token: refreshToken },
  });
}

function accessTokenFromRefresh(result: Awaited<ReturnType<typeof refreshAccessToken>>) {
  const parsed = parseBackendTokens(result.payload);
  return result.status >= 200 && result.status < 300 && parsed
    ? parsed.tokens.access_token
    : null;
}

function signedOutResponse(message: string): NextResponse {
  return finishLogout(
    NextResponse.json({
      success: true,
      message: "Signed out.",
      data: { message },
    })
  );
}

function finishLogout(response: NextResponse): NextResponse {
  clearRefreshCookie(response);
  return response;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return failureResponse(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed.");
  }

  const refreshToken = (await cookies()).get(REFRESH_TOKEN_COOKIE)?.value;
  const authorization = request.headers.get("authorization");
  const suppliedAccessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  let accessToken = suppliedAccessToken;

  if (!accessToken && refreshToken) {
    const refreshResult = await refreshAccessToken(refreshToken);
    accessToken = accessTokenFromRefresh(refreshResult) ?? undefined;
    if (!accessToken && refreshResult.status !== 401) {
      return finishLogout(backendErrorResponse(refreshResult));
    }
  }

  if (!accessToken) {
    return signedOutResponse("No active session.");
  }

  let result = await requestAuthBackend(API_ENDPOINTS.auth.logout, {
    method: "POST",
    accessToken,
  });

  if (result.status === 401 && refreshToken) {
    const refreshResult = await refreshAccessToken(refreshToken);
    const refreshedAccessToken = accessTokenFromRefresh(refreshResult);
    if (refreshedAccessToken) {
      result = await requestAuthBackend(API_ENDPOINTS.auth.logout, {
        method: "POST",
        accessToken: refreshedAccessToken,
      });
    } else if (refreshResult.status !== 401) {
      return finishLogout(backendErrorResponse(refreshResult));
    }
  }

  if (result.status === 401) {
    return signedOutResponse("The session was already expired.");
  }

  if (result.status < 200 || result.status >= 300) {
    return finishLogout(backendErrorResponse(result));
  }

  return finishLogout(
    NextResponse.json(result.payload, { status: result.status })
  );
}
