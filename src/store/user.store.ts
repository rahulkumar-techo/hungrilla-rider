import { create } from "zustand";
import { isAxiosError } from "axios";
import { authApi } from "@/api/auth.api";
import { secureStorage } from "@/lib/secureStorage";
import { authSession } from "@/lib/auth-session";
import { setupApiClient, setLoggingOut } from "@/api/client";
import { queryClient } from "@/api/query-client";
import { connectSocket, disconnectSocket } from "@/api/socket";
import type { User, UserRole, AuthTokens } from "@/types/auth.types";

export type { User, UserRole, AuthTokens };

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (tokens: AuthTokens, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateTokens: (tokens: AuthTokens) => Promise<void>;
  setUser: (user: User) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  hydrateSession: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  getSocketConnection: () => Promise<any>;
}

export type UserState = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,
};

function toUserRole(_role: string | undefined): UserRole {
  return "delivery";
}

function mapApiUserToStoreUser(apiUser: any): User {
  if (!apiUser) {
    return {
      id: "",
      username: "",
      name: "",
      role: "delivery",
    };
  }
  return {
    id: apiUser.id || "",
    username: apiUser.username || "",
    name: apiUser.name || "",
    phone: apiUser.phone || "",
    email: apiUser.email || "",
    role: toUserRole(apiUser.role),
    currentLocation: apiUser.currentLocation,
    isOnline: apiUser.isOnline ?? false,
    avatarUrl: apiUser.avatarUrl || apiUser.profileImage || apiUser.avatar || "",
    avatar: apiUser.profileImage || apiUser.avatar || apiUser.avatarUrl || "",
    profileImage: apiUser.profileImage || apiUser.avatar || apiUser.avatarUrl || "",
    kycStatus: apiUser.kycStatus ?? "",
    kycNotes: apiUser.kycNotes ?? null,
    vehicleType: apiUser.vehicleType ?? null,
    vehicleNumber: apiUser.vehicleNumber ?? null,
  };
}

function isNetworkFailure(error: unknown): boolean {
  if (isAxiosError(error)) {
    return !error.response || error.code === "ECONNABORTED" || error.code === "ERR_NETWORK" || (error.response?.status ? error.response.status >= 500 : true);
  }
  return false;
}

export const useUserStore = create<UserState>()((set, get) => ({
  ...initialState,

  login: async (tokens, user) => {
    await Promise.all([
      secureStorage.setTokens(tokens),
      secureStorage.setUser(user),
    ]);
    authSession.setToken(tokens.accessToken);
    connectSocket(tokens.accessToken);
    set({
      accessToken: tokens.accessToken,
      isAuthenticated: true,
      user,
    });
  },

  logout: async () => {
    setLoggingOut(true);
    try {
      disconnectSocket();
      await Promise.all([
        secureStorage.removeTokens(),
        secureStorage.removeUser(),
      ]);
      authSession.clear();
      queryClient.clear();
      set({ ...initialState, isHydrated: true });
    } finally {
      setLoggingOut(false);
    }
  },

  updateTokens: async (tokens) => {
    await secureStorage.setTokens(tokens);
    authSession.setToken(tokens.accessToken);
    set({ accessToken: tokens.accessToken, isAuthenticated: true });
  },

  setUser: (user: User) => {
    secureStorage.setUser(user).catch(() => {});
    set({ user });
  },

  setOnlineStatus: (isOnline: boolean) => {
    set((state) => ({
      user: state.user ? { ...state.user, isOnline } : null,
    }));
  },

  hydrateSession: async () => {
    if (get().isHydrated || get().isLoading) return;

    set({ isLoading: true });

    try {
      const [storedTokens, storedUser] = await Promise.all([
        secureStorage.getTokens(),
        secureStorage.getUser(),
      ]);

      if (!storedTokens?.accessToken) {
        set({ ...initialState, isHydrated: true });
        return;
      }

      authSession.setToken(storedTokens.accessToken);
      connectSocket(storedTokens.accessToken);

      // Hydrate stored user immediately so UI and role checks pass while offline
      set({
        accessToken: storedTokens.accessToken,
        isAuthenticated: true,
        user: storedUser || null,
      });

      // Try fetching fresh profile from server
      const res = await authApi.me();
      const userObj = res.user || (res as any);
      const mappedUser = mapApiUserToStoreUser(userObj);
      await secureStorage.setUser(mappedUser);
      set({ user: mappedUser, isAuthenticated: true });
    } catch (error) {
      if (!isNetworkFailure(error)) {
        const status = (error as any)?.response?.status;
        if (status === 401 || status === 403) {
          await Promise.all([secureStorage.removeTokens(), secureStorage.removeUser()]);
          set({ ...initialState, isHydrated: true });
        }
      }
    } finally {
      set({ isLoading: false, isHydrated: true });
    }
  },

  updateUser: (updates) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...updates };
    secureStorage.setUser(updated).catch(() => {});
    set({ user: updated });
  },

  getSocketConnection: async () => {
    const token = get().accessToken || (await secureStorage.getTokens())?.accessToken;
    if (!token) return null;
    return connectSocket(token);
  },
}));

setupApiClient({
  getTokens: () => secureStorage.getTokens(),
  updateTokens: (tokens: AuthTokens) => useUserStore.getState().updateTokens(tokens),
  logout: () => useUserStore.getState().logout(),
});
