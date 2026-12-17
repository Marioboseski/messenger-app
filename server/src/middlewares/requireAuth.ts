import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Missing access token", "UNAUTHORIZED");
  }

  req.userId = verifyAccessToken(header.slice("Bearer ".length));
  next();
};
