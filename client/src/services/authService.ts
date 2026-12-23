import { ApiError } from "@/lib/api-error";
import type { AuthResponse, AuthTokens, LoginInput, RegisterInput, User } from "@/types/auth";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      res.status,
      body?.error?.message ?? `Request failed with status ${res.status}`,
      body?.error?.code,
    );
  }

  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const register = (data: RegisterInput) =>
  request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(data) });

export const login = (data: LoginInput) =>
  request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(data) });

export const refresh = (refreshToken: string) =>
  request<AuthTokens>("/api/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });

export const logout = (refreshToken: string) =>
  request<void>("/api/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) });

export const getMe = (accessToken: string) =>
  request<{ user: User }>("/api/auth/me", { headers: { Authorization: `Bearer ${accessToken}` } });
