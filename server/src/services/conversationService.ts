import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import { publicProfileSelect } from "../types/user.js";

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

export async function getConversation(conversationId: number, myId: number) {
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      participations: { some: { userId: myId } },
    },
    select: {
      id: true,
      group: { select: { name: true, avatar: true } },
      participations: {
        select: { role: true, lastReadMessageId: true, user: { select: publicProfileSelect } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!conversation) {
    throw new AppError(404, "Conversation not found", "CONVERSATION_NOT_FOUND");
  }

  return {
    id: conversation.id,
    type: conversation.group ? "group" : "direct",
    group: conversation.group,
    participants: conversation.participations.map(({ role, lastReadMessageId, user }) => ({
      ...user,
      role,
      lastReadMessageId,
    })),
  };
}

export async function assertParticipant(conversationId: number, userId: number) {
  const participation = await prisma.conversationParticipation.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
    select: { id: true },
  });

  if (!participation) {
    throw new AppError(404, "Conversation not found", "CONVERSATION_NOT_FOUND");
  }
}
