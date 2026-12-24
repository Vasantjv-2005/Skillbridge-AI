import { envConfig } from "./env";

export const apiConfig = {
  baseUrl: envConfig.apiBaseUrl.replace(/\/+$/, ""),
  timeoutMs: envConfig.apiTimeoutMs,
  defaultHeaders: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
} as const;
