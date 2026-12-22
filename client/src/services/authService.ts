import type { AuthResponse, RegisterInput, LoginInput } from "@/types/auth";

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

export const login = async (data: LoginInput): Promise<AuthResponse> => {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data)
  })

  return res.json();
}