import { prisma } from "../lib/prisma.js";
import { publicUserSelect } from "../types/auth.js";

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

export type UpdateMeData = {
  name?: string;
  username?: string;
};

export function updateMe(userId: number, data: UpdateMeData) {
  return prisma.user.update({
    where: { id: userId },
    data: { name: data.name, username: data.username },
    select: publicUserSelect,
  });
}
