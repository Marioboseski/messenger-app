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
