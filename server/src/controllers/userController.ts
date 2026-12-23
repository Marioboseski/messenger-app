import type { Request, Response } from "express";
import * as userService from "../services/userService.js";
import { AppError } from "../errors/AppError.js";

export async function searchUsers(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q : "";

  const users = await userService.searchUsers(req.userId!, q);
  res.json(users);
}

export async function getUserById(req: Request<{ id: string }>, res: Response) {
  const id = Number(req.params.id);

  const user = await userService.getUserById(id);
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  res.json(user);
}

export async function updateMe(req: Request, res: Response) {
  const { name, username } = req.body;

  const user = await userService.updateMe(req.userId!, { name, username });
  res.json(user);
}
