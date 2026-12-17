import type { Request, Response } from "express";
import * as authService from "../services/authService.js";
import { AppError } from "../errors/AppError.js";
import type { LoginInput, RefreshTokenInput, RegisterInput } from "../schemas/authSchemas.js";

export async function register(req: Request<{}, {}, RegisterInput>, res: Response) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function login(req: Request<{}, {}, LoginInput>, res: Response) {
  const result = await authService.login(req.body);
  res.json(result);
}

export async function refresh(req: Request<{}, {}, RefreshTokenInput>, res: Response) {
  const tokens = await authService.refresh(req.body.refreshToken);
  res.json(tokens);
}

export async function logout(req: Request<{}, {}, RefreshTokenInput>, res: Response) {
  await authService.logout(req.body.refreshToken);
  res.status(204).end();
}

export async function me(req: Request, res: Response) {
  if (req.userId === undefined) {
    throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
  }

  const user = await authService.getMe(req.userId);
  res.json({ user });
}
