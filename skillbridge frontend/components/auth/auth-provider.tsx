"use client";

import * as React from "react";

import { ApiError } from "@/lib/api-error";
import {
  setAccessTokenProvider,
  setUnauthorizedHandler,
} from "@/lib/api-client";
import { DEVELOPMENT_DEMO_SESSION_COOKIE } from "@/constants/auth";
import { authService, type LoginPayload, type RegisterPayload } from "@/services/auth.service";
import type { AuthUser } from "@/types/auth";

const DEMO_USER_EMAIL_STORAGE_KEY = "skillbridge_demo_user_email";

// Development demo mode: when NODE_ENV is "development", login submissions
// in development bypass the real backend and create a temporary demo session.
// This allows frontend development without a connected backend authentication service.
// In production (NODE_ENV === "production"), real authentication is always used.
// NEXT_PUBLIC_NODE_ENV is not required - we use the standard NODE_ENV which
// Next.js sets to "development" in dev and "production" in build.
export const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  retrySession: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [status, setStatus] = React.useState<AuthStatus>("loading");
  const [error, setError] = React.useState<string | null>(null);
  const accessToken = React.useRef<string | null>(null);
  const refreshRequest = React.useRef<Promise<boolean> | null>(null);

  const clearSession = React.useCallback(() => {
    accessToken.current = null;
    if (IS_DEVELOPMENT) {
      window.sessionStorage.removeItem(DEMO_USER_EMAIL_STORAGE_KEY);
      document.cookie = `${DEVELOPMENT_DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
    setUser(null);
  }, []);

  const refreshForRequest = React.useCallback((): Promise<boolean> => {
    if (IS_DEVELOPMENT && accessToken.current === "demo-token") {
      return Promise.resolve(false);
    }

    if (refreshRequest.current) return refreshRequest.current;

    const pending = (async () => {
      try {
        const response = await authService.refresh();
        accessToken.current = response.data.accessToken;
        setUser(response.data.user);
        setStatus("authenticated");
        setError(null);
        return true;
      } catch (requestError) {
        if (requestError instanceof ApiError && requestError.status === 401) {
          clearSession();
          setStatus("unauthenticated");
          setError(null);
          return false;
        }
        throw requestError;
      } finally {
        refreshRequest.current = null;
      }
    })();

    refreshRequest.current = pending;
    return pending;
  }, [clearSession]);

  const loadSession = React.useCallback(async () => {
    if (IS_DEVELOPMENT) {
      const demoEmail = window.sessionStorage.getItem(DEMO_USER_EMAIL_STORAGE_KEY);
      if (!demoEmail) {
        clearSession();
        setStatus("unauthenticated");
        setError(null);
        return;
      }

      accessToken.current = "demo-token";
      setUser({
        id: "demo-user",
        email: demoEmail,
        role: "user",
        status: "active",
        is_email_verified: true,
      });
      setStatus("authenticated");
      setError(null);
      return;
    }

    const response = await authService.refresh();
    accessToken.current = response.data.accessToken;
    const currentUser = await authService.getCurrentUser(
      response.data.accessToken
    );
    setUser(currentUser.data);
    setStatus("authenticated");
  }, [clearSession]);

  const retrySession = React.useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      await loadSession();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        clearSession();
        setStatus("unauthenticated");
        setError(null);
        return;
      }
      setStatus("error");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to verify your session. Please try again."
      );
    }
  }, [clearSession, loadSession]);

  React.useEffect(() => {
    setAccessTokenProvider(() =>
      accessToken.current?.startsWith("demo-token") ? null : accessToken.current
    );
    setUnauthorizedHandler(refreshForRequest);
    return () => {
      setAccessTokenProvider(null);
      setUnauthorizedHandler(null);
    };
  }, [refreshForRequest]);

  React.useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        await loadSession();
      } catch (requestError) {
        if (cancelled) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          clearSession();
          setStatus("unauthenticated");
          return;
        }
        setStatus("error");
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to verify your session. Please try again."
        );
      }
    };

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, [clearSession, loadSession]);

  const login = React.useCallback(
    async (payload: LoginPayload) => {
      setError(null);

      // In development mode, allow demo login with any non-empty credentials
      // that pass basic frontend validation. This bypasses the real backend
      // authentication service for frontend development purposes.
      if (IS_DEVELOPMENT) {
        const demoUser: AuthUser = {
          id: "demo-user",
          email: payload.email,
          role: "user",
          status: "active",
          is_email_verified: true,
        };
        window.sessionStorage.setItem(DEMO_USER_EMAIL_STORAGE_KEY, demoUser.email);
        document.cookie = `${DEVELOPMENT_DEMO_SESSION_COOKIE}=1; Path=/; SameSite=Lax`;
        accessToken.current = "demo-token";
        setUser(demoUser);
        setStatus("authenticated");
        return;
      }

      // Production: use real backend authentication
      const response = await authService.login(payload);
      accessToken.current = response.data.accessToken;
      setUser(response.data.user);
      setStatus("authenticated");
    },
    []
  );

  const register = React.useCallback(async (payload: RegisterPayload) => {
    setError(null);

    // In development demo mode, skip backend account creation.
    // The frontend form validation is sufficient for development preview.
    // Show a simple demo confirmation and redirect user to login.
    if (IS_DEVELOPMENT) {
      return;
    }

    // Production: use real backend registration
    await authService.register(payload);
  }, []);

  const logout = React.useCallback(async () => {
    const currentToken = accessToken.current;
    try {
      if (currentToken && !currentToken.startsWith("demo-token")) {
        await authService.logout(currentToken);
      }
    } finally {
      clearSession();
      setStatus("unauthenticated");
      setError(null);
    }
  }, [clearSession]);

  const value = React.useMemo(
    () => ({
      user,
      status,
      error,
      login,
      register,
      logout,
      retrySession,
    }),
    [user, status, error, login, register, logout, retrySession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
