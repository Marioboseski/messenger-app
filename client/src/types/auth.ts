export type RegisterInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string,
  password: string,
}

export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  avatar: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthResponse = AuthTokens & {
  user: User;
};
