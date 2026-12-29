import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";

export async function createGroup(myId: number, name: string, memberIds: number[]) {
  const otherIds = [...new Set(memberIds)].filter((id) => id !== myId);

  if (otherIds.length === 0) {
    throw new AppError(400, "A group needs at least one other member", "GROUP_TOO_SMALL");
  }

  const existingCount = await prisma.user.count({ where: { id: { in: otherIds } } });
  if (existingCount !== otherIds.length) {
    throw new AppError(404, "One or more users were not found", "USER_NOT_FOUND");
  }

  return prisma.conversation.create({
    data: {
      group: { create: { name, createdById: myId } },
      participations: {
        create: [
          { userId: myId, role: "ADMIN" },
          ...otherIds.map((userId) => ({ userId, role: "MEMBER" as const })),
        ],
      },
    },
    select: { id: true },
  });
}
