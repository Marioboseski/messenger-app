import { prisma } from "../lib/prisma.js";

const publicProfileSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
  lastSeenAt: true,
} as const;

const SEARCH_LIMIT = 20;

export function searchUsers(currentUserId: number, q: string) {
  return prisma.user.findMany({
    where: {
      id: { not: currentUserId },
      OR: [{ name: { contains: q } }, { username: { contains: q } }],
    },
    select: publicProfileSelect,
    orderBy: { username: "asc" },
    take: SEARCH_LIMIT,
  });
}

export function getUserById(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: publicProfileSelect,
  });
}
