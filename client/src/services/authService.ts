import { request } from "@/lib/http";
import type { AuthResponse, AuthTokens, LoginInput, RegisterInput, User } from "@/types/auth";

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
