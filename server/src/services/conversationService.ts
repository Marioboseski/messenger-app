import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";

export async function openDirectConversation(myId: number, otherUserId: number) {
  if (myId === otherUserId) {
    throw new AppError(400, "You cannot start a conversation with yourself", "SELF_CONVERSATION");
  }

  return prisma.$transaction(async (tx) => {
    const [firstId, secondId] = myId < otherUserId ? [myId, otherUserId] : [otherUserId, myId];
    const lockedUsers = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM users WHERE id IN (${firstId}, ${secondId}) ORDER BY id FOR UPDATE
    `;

    if (lockedUsers.length < 2) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    const existing = await tx.conversation.findFirst({
      where: {
        group: { is: null },
        AND: [
          { participations: { some: { userId: myId } } },
          { participations: { some: { userId: otherUserId } } },
        ],
      },
      select: { id: true },
    });

    if (existing) {
      return { conversation: existing, created: false };
    }

    const conversation = await tx.conversation.create({
      data: {
        participations: {
          create: [{ userId: myId }, { userId: otherUserId }],
        },
      },
      select: { id: true },
    });

    return { conversation, created: true };
  });
}
