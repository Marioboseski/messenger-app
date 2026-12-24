import { apiFetch } from "@/lib/api-client";
import type { User } from "@/types/auth";
import type { PublicProfile, UpdateMeInput } from "@/types/user";

export const updateMe = (data: UpdateMeInput) =>
  apiFetch<User>("/api/users/me", { method: "PATCH", body: JSON.stringify(data) });

export const searchUsers = (q: string) =>
  apiFetch<PublicProfile[]>(`/api/users/search?q=${encodeURIComponent(q)}`);

export const getUserById = (id: number) => apiFetch<PublicProfile>(`/api/users/${id}`);
