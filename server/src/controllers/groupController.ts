import type { Request, Response } from "express";
import * as groupService from "../services/groupService.js";

export async function createGroup(req: Request, res: Response) {
  const name = String(req.body.name ?? "").trim();
  const memberIds: number[] = Array.isArray(req.body.memberIds)
    ? req.body.memberIds.map(Number)
    : [];

  const conversation = await groupService.createGroup(req.userId!, name, memberIds);
  res.status(201).json(conversation);
}
