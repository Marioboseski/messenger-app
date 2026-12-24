import { create } from "zustand";

import { ApiError } from "@/lib/api-error";
import { queryClient } from "@/lib/query-client";
import { tokenStorage } from "@/lib/token-storage";
import * as authService from "@/services/authService";
import type { AuthResponse, AuthTokens, User } from "@/types/auth";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthState = {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
  signIn: (session: AuthResponse) => Promise<void>;
  setTokens: (tokens: AuthTokens) => Promise<void>;
  setUser: (user: User) => void;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

let restorePromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()((set) => ({
  status: "loading",
  user: null,
  accessToken: null,

  signIn: async ({ user, accessToken, refreshToken }) => {
    await tokenStorage.setRefreshToken(refreshToken);
    set({ status: "authenticated", user, accessToken });
  },

  setTokens: async ({ accessToken, refreshToken }) => {
    await tokenStorage.setRefreshToken(refreshToken);
    set({ accessToken });
  },

  setUser: (user) => set({ user }),

  signOut: async () => {
    const refreshToken = await tokenStorage.getRefreshToken();

    await tokenStorage.clearRefreshToken();
    set({ status: "unauthenticated", user: null, accessToken: null });
    queryClient.clear();

    if (refreshToken) {
      await authService.logout(refreshToken).catch(() => {});
    }
  },

  restoreSession: () => {
    restorePromise ??= (async () => {
      const storedToken = await tokenStorage.getRefreshToken();
      if (!storedToken) {
        set({ status: "unauthenticated" });
        return;
      }

      try {
        const tokens = await authService.refresh(storedToken);
        await tokenStorage.setRefreshToken(tokens.refreshToken);

        const { user } = await authService.getMe(tokens.accessToken);
        set({ status: "authenticated", user, accessToken: tokens.accessToken });
      } catch (error) {
        // Forget the token only if the server rejected it; after a network error it may still be valid.
        if (error instanceof ApiError && error.status === 401) {
          await tokenStorage.clearRefreshToken();
        }
        set({ status: "unauthenticated", user: null, accessToken: null });
      }
    })();

    return restorePromise;
  },
}));
