import { ApiError } from "@/lib/api-error";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type RequestOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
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
