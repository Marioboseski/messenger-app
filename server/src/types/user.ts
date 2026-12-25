import type { Prisma } from "../generated/prisma/client.js";

export const publicProfileSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
  lastSeenAt: true,
} satisfies Prisma.UserSelect;
