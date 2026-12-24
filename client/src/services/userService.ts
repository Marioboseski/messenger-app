import { apiFetch } from "@/lib/api-client";
import type { User } from "@/types/auth";
import type { UpdateMeInput } from "@/types/user";

export const updateMe = (data: UpdateMeInput) =>
  apiFetch<User>("/api/users/me", { method: "PATCH", body: JSON.stringify(data) });
