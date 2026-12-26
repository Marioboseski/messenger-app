import type { Request, Response } from "express";
import * as messageService from "../services/messageService.js";

function toPositiveInt(value: unknown) {
  const number = typeof value === "string" ? Number(value) : NaN;
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

export async function getMessages(req: Request<{ conversationId: string }>, res: Response) {
  const conversationId = Number(req.params.conversationId);

  const page = await messageService.getMessages(conversationId, req.userId!, {
    cursor: toPositiveInt(req.query.cursor),
    limit: toPositiveInt(req.query.limit),
  });

  res.json(page);
}

export async function sendMessage(req: Request<{ conversationId: string }>, res: Response) {
  const conversationId = Number(req.params.conversationId);

  const message = await messageService.sendMessage(conversationId, req.userId!, req.body.body);
  res.status(201).json(message);
}

export async function markAsRead(req: Request<{ conversationId: string }>, res: Response) {
  const conversationId = Number(req.params.conversationId);
  const messageId = Number(req.body.messageId);

  await messageService.markAsRead(conversationId, req.userId!, messageId);
  res.status(204).end();
}
