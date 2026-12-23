import { ApiError } from "@/lib/api-error";
import { request, type RequestOptions } from "@/lib/http";
import { tokenStorage } from "@/lib/token-storage";
import * as authService from "@/services/authService";
import { useAuthStore } from "@/stores/auth-store";

let refreshPromise: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= (async () => {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const tokens = await authService.refresh(refreshToken);
      await useAuthStore.getState().setTokens(tokens);
      return tokens.accessToken;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const send = (accessToken: string | null) =>
    request<T>(path, {
      ...options,
      headers: {
        ...options.headers,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });

  const usedToken = useAuthStore.getState().accessToken;

  try {
    return await send(usedToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;

    const currentToken = useAuthStore.getState().accessToken;
    const newToken =
      currentToken && currentToken !== usedToken ? currentToken : await refreshAccessToken();

    if (!newToken) {
      await useAuthStore.getState().signOut();
      throw error;
    }

    return send(newToken);
  }
}
