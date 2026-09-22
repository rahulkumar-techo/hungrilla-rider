import { api } from "./client";
import type { LoginFormValues } from "@/validation/login.schema";
import type { RegisterFormValues } from "@/validation/register.schema";
import type {
  LoginApiResponse,
  MeApiResponse,
  PasswordResetRequestPayload,
  PasswordResetRequestResponse,
  PasswordResetConfirmPayload,
  PasswordResetConfirmResponse,
} from "@/types/auth.types";

export const authApi = {
  login: async (payload: LoginFormValues) => {
    const { data } = await api.post<LoginApiResponse>("/auth/login", payload);
    return data;
  },
  register: async (payload: RegisterFormValues) => {
    const { data } = await api.post<LoginApiResponse>("/auth/register", payload);
    return data;
  },
  logout: async () => {
    const { data } = await api.post("/auth/logout");
    return data;
  },
  refresh: async (payload: { refreshToken: string }) => {
    const { data } = await api.post("/auth/refresh", payload);
    return data;
  },
  refreshToken: async (refreshToken: string) => {
    const { data } = await api.post("/auth/refresh", { refreshToken });
    return data;
  },
  me: async () => {
    const { data } = await api.get<MeApiResponse>("/auth/me");
    return data;
  },
  getProfile: async () => {
    const { data } = await api.get<MeApiResponse>("/auth/me");
    return data;
  },
  requestPasswordReset: async (payload: PasswordResetRequestPayload) => {
    const { data } = await api.post<PasswordResetRequestResponse>("/auth/password/reset-request", payload);
    return data;
  },
  confirmPasswordReset: async (payload: PasswordResetConfirmPayload) => {
    const { data } = await api.post<PasswordResetConfirmResponse>("/auth/password/reset", payload);
    return data;
  },
};
