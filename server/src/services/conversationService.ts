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

export async function getConversations(myId: number) {
  const participations = await prisma.conversationParticipation.findMany({
    where: {
      userId: myId,
      conversation: { OR: [{ lastMessageId: { not: null } }, { group: { isNot: null } }] },
    },
    orderBy: { conversation: { updatedAt: "desc" } },
    select: {
      conversation: {
        select: {
          id: true,
          updatedAt: true,
          group: { select: { name: true, avatar: true } },
          lastMessage: { select: { id: true, body: true, senderId: true, createdAt: true } },
          participations: {
            where: { userId: { not: myId } },
            take: 1,
            select: { user: { select: publicProfileSelect } },
          },
        },
      },
    },
  });

  const unreadCounts = await countUnread(myId);

  return participations.map(({ conversation }) => ({
    id: conversation.id,
    type: conversation.group ? "group" : "direct",
    group: conversation.group,
    otherUser: conversation.group ? null : (conversation.participations[0]?.user ?? null),
    lastMessage: conversation.lastMessage,
    lastActivityAt: conversation.updatedAt,
    unreadCount: unreadCounts.get(conversation.id) ?? 0,
  }));
}
async function countUnread(myId: number) {
  const rows = await prisma.$queryRaw<{ conversationId: number; unread: bigint }[]>`
    SELECT cp.conversation_id AS conversationId, COUNT(m.id) AS unread
    FROM conversation_participation cp
    JOIN messages m
      ON m.conversation_id = cp.conversation_id
     AND m.id > COALESCE(cp.last_read_message_id, 0)
     AND (m.sender_id IS NULL OR m.sender_id <> cp.user_id)
    WHERE cp.user_id = ${myId}
    GROUP BY cp.conversation_id
  `;

  return new Map(rows.map((row) => [Number(row.conversationId), Number(row.unread)]));
}
