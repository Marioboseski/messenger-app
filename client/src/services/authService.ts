import type { AuthResponse, RegisterInput } from "@/types/auth";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export const register = async (data: RegisterInput): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
};
