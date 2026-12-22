import type { Request, Response } from "express";
import * as userService from "../services/userService.js";

export async function searchUsers(req: Request, res: Response) {

  const q = typeof req.query.q === "string" ? req.query.q : "";

  const users = await userService.searchUsers(req.userId!, q);
  res.json(users);
}
