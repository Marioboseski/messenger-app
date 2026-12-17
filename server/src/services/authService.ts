import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import type { LoginInput, RegisterInput } from "../schemas/authSchemas.js";
import { publicUserSelect, type AuthTokens, type PublicUser } from "../types/auth.js";
import { generateRefreshToken, hashToken, refreshTokenExpiresAt, signAccessToken } from "../utils/tokens.js";

const BCRYPT_ROUNDS = 12;

// Used when the email does not exist, so a failed login takes the same time either way
// and an attacker cannot tell which emails are registered.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("dummy-password", BCRYPT_ROUNDS);

type AuthResult = AuthTokens & { user: PublicUser };

async function issueTokens(userId: number): Promise<AuthTokens> {
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshTokenExpiresAt(),
    },
  });

  return { accessToken: signAccessToken(userId), refreshToken };
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: input.email }, { username: input.username }] },
    select: { email: true },
  });

  if (existing) {
    const field = existing.email === input.email ? "Email" : "Username";
    throw new AppError(409, `${field} is already taken`, "CONFLICT");
  }

  const user = await prisma.user.create({
    data: { ...input, password: await bcrypt.hash(input.password, BCRYPT_ROUNDS) },
    select: publicUserSelect,
  });

  return { user, ...(await issueTokens(user.id)) };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { ...publicUserSelect, password: true },
  });

  const passwordMatches = await bcrypt.compare(
    input.password,
    user?.password ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordMatches) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const { password: _password, ...publicUser } = user;
  return { user: publicUser, ...(await issueTokens(user.id)) };
}

// Rotation: every refresh revokes the used token and issues a new pair.
export async function refresh(refreshToken: string): Promise<AuthTokens> {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
  });

  if (!stored) {
    throw new AppError(401, "Invalid refresh token", "INVALID_TOKEN");
  }

  if (stored.revokedAt) {
    // A revoked token was used again: it was probably stolen.
    // Log the user out of every device as a precaution.
    await prisma.refreshToken.updateMany({
      where: { userId: stored.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, "Refresh token has been revoked", "TOKEN_REVOKED");
  }

  if (stored.expiresAt <= new Date()) {
    throw new AppError(401, "Refresh token has expired", "TOKEN_EXPIRED");
  }

  // Only one request can revoke the token; a parallel request with the same token gets count 0.
  const { count } = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (count === 0) {
    throw new AppError(401, "Refresh token has been revoked", "TOKEN_REVOKED");
  }

  return issueTokens(stored.userId);
}

export async function logout(refreshToken: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getMe(userId: number): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  if (!user) {
    throw new AppError(404, "User not found", "NOT_FOUND");
  }

  return user;
}
