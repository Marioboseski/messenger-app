import type { Request, Response } from "express";
import * as conversationService from "../services/conversationService.js";

export async function openDirectConversation(req: Request, res: Response) {
  const myId = req.userId!;
  const otherUserId = Number(req.body.userId);

  const { conversation, created } = await conversationService.openDirectConversation(
    myId,
    otherUserId,
  );

  res.status(created ? 201 : 200).json(conversation);
}

export async function getConversation(req: Request<{ id: string }>, res: Response) {
  const conversationId = Number(req.params.id);

  const conversation = await conversationService.getConversation(conversationId, req.userId!);
  res.json(conversation);
}

export async function getConversations(req: Request, res: Response) {
  const conversations = await conversationService.getConversations(req.userId!);
  res.json(conversations);
}
