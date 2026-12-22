import { prisma } from "../lib/prisma.js";

const userSearchSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
  lastSeenAt: true,
} as const;

const SEARCH_LIMIT = 20;

export const searchUsers = (currentUserId: number, q: string) => {
  return prisma.user.findMany({
    where: {
      id: { not: currentUserId },
      OR: [{ name: { contains: q } }, { username: { contains: q } }],
    },
    select: userSearchSelect,
    orderBy: { username: "asc" },
    take: SEARCH_LIMIT,
  });
};
