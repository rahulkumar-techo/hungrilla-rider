import axios from "axios";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import type { AuthTokens } from "@/types/auth.types";

const RAW_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || "https://api.hungrilla.com/api").replace(/\/+$/, "");
const BASE_URL = RAW_BASE_URL.endsWith("/api") ? RAW_BASE_URL : `${RAW_BASE_URL}/api`;

// eslint-disable-next-line import/no-named-as-default-member
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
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
    (res) => res,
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
        } catch {
          if (options?.logout) {
            await options.logout();
          }
        }
      }
      return Promise.reject(error);
    }
  );
}
