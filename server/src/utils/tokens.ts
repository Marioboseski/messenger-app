import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";

export function signAccessToken(userId: number): string {
  return jwt.sign({}, env.JWT_ACCESS_SECRET, {
    subject: String(userId),
    expiresIn: env.ACCESS_TOKEN_TTL_MINUTES * 60,
    algorithm: "HS256",
  });
}

export function verifyAccessToken(token: string): number {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ["HS256"] });
    const userId = Number(typeof payload === "string" ? NaN : payload.sub);
    if (!Number.isInteger(userId)) throw new Error("Invalid subject");
    return userId;
  } catch {
    throw new AppError(401, "Invalid or expired access token", "INVALID_TOKEN");
  }
}

// Refresh tokens are random strings (not JWTs). Only their SHA-256 hash is stored in the database.
export function generateRefreshToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function refreshTokenExpiresAt(): Date {
  return new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
}
