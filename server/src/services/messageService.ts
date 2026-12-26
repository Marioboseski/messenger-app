import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import { assertParticipant } from "./conversationService.js";

const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 50;

const messageSelect = {
  id: true,
  body: true,
  senderId: true,
  createdAt: true,
} as const;

type PageOptions = {
  cursor?: number;
  limit?: number;
};

export async function getMessages(conversationId: number, myId: number, options: PageOptions) {
  await assertParticipant(conversationId, myId);

  const limit = Math.min(options.limit ?? DEFAULT_LIMIT, MAX_LIMIT);

  const rows = await prisma.message.findMany({
    where: {
      conversationId,
      ...(options.cursor ? { id: { lt: options.cursor } } : {}),
    },
    orderBy: { id: "desc" },
    take: limit + 1,
    select: messageSelect,
  });

  const hasMore = rows.length > limit;
  const messages = hasMore ? rows.slice(0, limit) : rows;
  const oldest = messages.at(-1);

  return {
    messages,
    nextCursor: hasMore && oldest ? oldest.id : null,
  };
}

export async function sendMessage(conversationId: number, myId: number, body: string) {
  await assertParticipant(conversationId, myId);

  return prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: { conversationId, senderId: myId, body },
      select: messageSelect,
    });

    await tx.conversation.update({
      where: { id: conversationId },
      data: { lastMessageId: message.id },
    });

    await tx.conversationParticipation.update({
      where: { conversationId_userId: { conversationId, userId: myId } },
      data: { lastReadMessageId: message.id },
    });

    return message;
  });
}

export async function markAsRead(conversationId: number, myId: number, messageId: number) {
  await assertParticipant(conversationId, myId);

  const message = await prisma.message.findFirst({
    where: { id: messageId, conversationId },
    select: { id: true },
  });
  if (!message) {
    throw new AppError(404, "Message not found", "MESSAGE_NOT_FOUND");
  }

  await prisma.conversationParticipation.updateMany({
    where: {
      conversationId,
      userId: myId,
      OR: [{ lastReadMessageId: null }, { lastReadMessageId: { lt: messageId } }],
    },
    data: { lastReadMessageId: messageId },
  });
}
