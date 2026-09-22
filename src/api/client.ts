import axios from "axios";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import type { AuthTokens } from "@/types/auth.types";

const RAW_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || "https://hungrilla.com/api").replace(/\/+$/, "");
const BASE_URL = RAW_BASE_URL.endsWith("/api") ? RAW_BASE_URL : `${RAW_BASE_URL}/api`;

// eslint-disable-next-line import/no-named-as-default-member
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let isLoggingOut = false;

export function setLoggingOut(val: boolean) {
  isLoggingOut = val;
}

export function setupApiClient(options?: {
  getTokens?: () => Promise<AuthTokens | null>;
  updateTokens?: (tokens: AuthTokens) => Promise<void>;
  logout?: () => Promise<void>;
}) {
  api.interceptors.request.use(async (config) => {
    const token = authSession.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (res) => {
      // Check if backend returned HTML (e.g. SPA index.html fallback for unrouted API endpoints)
      if (
        typeof res.data === "string" &&
        (res.data.trim().startsWith("<!doctype html") ||
          res.data.trim().startsWith("<html"))
      ) {
        return Promise.reject(
          new Error(`Backend endpoint '${res.config.url}' is not implemented on server (returned HTML SPA index instead of JSON).`)
        );
      }
      return res;
    },
    async (error) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && !originalRequest._retry && !isLoggingOut) {
        originalRequest._retry = true;
        try {
          const stored = options?.getTokens
            ? await options.getTokens()
            : await secureStorage.getTokens();

          if (!stored?.refreshToken) throw new Error("No refresh token");
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
            refreshToken: stored.refreshToken,
          });
          const newToken = data.token || (data as any).accessToken;
          if (!newToken) throw new Error("No new access token");

          authSession.setAccessToken(newToken);
          const newTokens: AuthTokens = {
            accessToken: newToken,
            refreshToken: (data as any).refreshToken || stored.refreshToken,
          };
          if (options?.updateTokens) {
            await options.updateTokens(newTokens);
          } else {
            await secureStorage.setTokens(newTokens);
          }

          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } catch (refreshErr: any) {
          // Only log out if refresh token was explicitly rejected (401/403) by the server
          // Never log out on network connectivity issues or offline state
          const status = refreshErr?.response?.status;
          if ((status === 401 || status === 403) && options?.logout) {
            await options.logout();
          }
        }
      }
      return Promise.reject(error);
    }
  );
}
