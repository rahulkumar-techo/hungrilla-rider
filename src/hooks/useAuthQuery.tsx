import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "@/api/auth.api";
import { useUserStore } from "@/store/user.store";
import type { LoginFormValues } from "@/validation/login.schema";
import type { RegisterFormValues } from "@/validation/register.schema";
import type { User, AuthTokens } from "@/types/auth.types";

function extractTokens(data: any): AuthTokens {
  const token = data.token || data.accessToken || data.tokens?.accessToken || "";
  const refreshToken = data.refreshToken || data.tokens?.refreshToken || "";
  return {
    accessToken: token,
    refreshToken,
    accessTokenExpiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    refreshTokenExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
  };
}

export function useLogin() {
  const login = useUserStore((s) => s.login);

  return useMutation({
    mutationFn: (values: LoginFormValues) => authApi.login(values),
    onSuccess: async (data: any) => {
      const tokens = extractTokens(data);
      const user: User = {
        id: data.user?.id || "",
        username: data.user?.username || "",
        name: data.user?.name || "",
        phone: data.user?.phone || "",
        email: data.user?.email || "",
        role: data.user?.role || "delivery",
        isOnline: data.user?.isOnline ?? false,
        currentLocation: data.user?.currentLocation,
      };
      await login(tokens, user);
    },
  });
}

export function useRegister() {
  const login = useUserStore((s) => s.login);

  return useMutation({
    mutationFn: (values: RegisterFormValues) => authApi.register(values),
    onSuccess: async (data: any) => {
      const tokens = extractTokens(data);
      const user: User = {
        id: data.user?.id || "",
        username: data.user?.username || "",
        name: data.user?.name || "",
        phone: data.user?.phone || "",
        email: data.user?.email || "",
        role: data.user?.role || "delivery",
        isOnline: data.user?.isOnline ?? false,
        currentLocation: data.user?.currentLocation,
      };
      await login(tokens, user);
    },
  });
}

export function useLogout() {
  const logout = useUserStore((s) => s.logout);
  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } catch {
        // ignore
      }
    },
    onSettled: async () => {
      await logout();
    },
  });
}

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => authApi.me(),
  });
}
