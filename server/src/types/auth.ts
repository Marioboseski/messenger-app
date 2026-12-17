import type { Prisma } from "../generated/prisma/client.js";

// Fields of a user that are safe to send to the client (never the password hash).
export const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  avatar: true,
  lastSeenAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};
