import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { lockRow } from "@/lib/database-locks";
import { HttpError } from "@/lib/api";

export const ADMIN_SESSION_COOKIE = "globaltech_admin_session";
export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_SESSION_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const ROTATION_GRACE_MS = 10 * 1000;

const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  countryCode: true,
  number: true,
  phone: true,
  avatarUrl: true,
  role: true,
  isSuperAdmin: true,
  staffActive: true,
  adminRoleId: true,
  isVerified: true,
  sessionVersion: true,
  deletedAt: true,
};

const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const tokenFromRequest = (request) =>
  request.cookies?.get?.(ADMIN_SESSION_COOKIE)?.value ||
  request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))
    ?.slice(ADMIN_SESSION_COOKIE.length + 1);

/** Hash the current request's cookie token without exposing the token to callers. */
export function sessionHashFromRequest(request) {
  const token = tokenFromRequest(request);
  return token ? hashToken(token) : null;
}

function activeUser(user) {
  return user &&
    user.role === "ADMIN" &&
    user.staffActive &&
    user.isVerified &&
    !user.deletedAt;
}

async function findSession(token, now = new Date()) {
  if (!token || token.length > 200) return null;
  const session = await prisma.refreshToken.findUnique({
    where: { hash: hashToken(token) },
    select: {
      id: true,
      family: true,
      createdAt: true,
      expiresAt: true,
      revokedAt: true,
      rotatedAt: true,
      user: { select: userSelect },
    },
  });
  if (
    !session ||
    session.revokedAt ||
    session.expiresAt <= now ||
    (session.rotatedAt && now.getTime() - session.rotatedAt.getTime() > ROTATION_GRACE_MS) ||
    !activeUser(session.user)
  ) return null;
  return session;
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await findSession(token);
  return session?.user ?? null;
}

export async function requireUser(request, role) {
  const session = await findSession(tokenFromRequest(request));
  if (!session) throw new HttpError(401, "Sign in to continue.");
  if (role && session.user.role !== role) throw new HttpError(403, "You don't have access to this resource.");
  return session.user;
}

export async function createAdminSession(user) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_MS);
  await prisma.refreshToken.create({
    data: {
      hash: hashToken(token),
      userId: user.id,
      family: randomUUID().replace(/-/g, ""),
      expiresAt,
    },
  });
  return { token, expiresAt };
}

export function setAdminSessionCookie(response, token, expiresAt) {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.headers.append(
    "Set-Cookie",
    `${ADMIN_SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`,
  );
}

export function clearAdminSessionCookie(response) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.headers.append(
    "Set-Cookie",
    `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
  );
}

export async function revokeAdminSession(request) {
  const token = tokenFromRequest(request);
  if (!token) return;
  const session = await prisma.refreshToken.findUnique({
    where: { hash: hashToken(token) },
    select: { id: true, family: true },
  });
  if (!session) return;
  await prisma.refreshToken.updateMany({
    where: {
      ...(session.family ? { family: session.family } : { id: session.id }),
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
}

export async function refreshAdminSession(request) {
  const token = tokenFromRequest(request);
  const now = new Date();
  if (!token || token.length > 200) throw new HttpError(401, "Your session has expired. Sign in again.");

  const replacementToken = randomBytes(32).toString("base64url");
  const outcome = await prisma.$transaction(async (tx) => {
    let session = await tx.refreshToken.findUnique({
      where: { hash: hashToken(token) },
      select: {
        id: true,
        userId: true,
        family: true,
        createdAt: true,
        expiresAt: true,
        revokedAt: true,
        rotatedAt: true,
        user: { select: userSelect },
      },
    });
    if (!session || session.revokedAt || session.expiresAt <= now || !activeUser(session.user)) return { kind: "invalid" };

    await lockRow(tx, "refreshToken", session.id);
    session = await tx.refreshToken.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        userId: true,
        family: true,
        createdAt: true,
        expiresAt: true,
        revokedAt: true,
        rotatedAt: true,
        user: { select: userSelect },
      },
    });
    if (!session || session.revokedAt || session.expiresAt <= now || !activeUser(session.user)) return { kind: "invalid" };

    if (session.rotatedAt) {
      if (now.getTime() - session.rotatedAt.getTime() <= ROTATION_GRACE_MS) return { kind: "raced" };
      await tx.refreshToken.updateMany({
        where: session.family ? { family: session.family, revokedAt: null } : { id: session.id, revokedAt: null },
        data: { revokedAt: now },
      });
      return { kind: "reused" };
    }

    const absoluteExpiry = new Date(session.createdAt.getTime() + MAX_SESSION_AGE_MS);
    const expiresAt = new Date(Math.min(now.getTime() + ADMIN_SESSION_TTL_MS, absoluteExpiry.getTime()));
    await tx.refreshToken.update({ where: { id: session.id }, data: { rotatedAt: now } });
    await tx.refreshToken.create({
      data: {
        hash: hashToken(replacementToken),
        userId: session.userId,
        family: session.family || randomUUID().replace(/-/g, ""),
        expiresAt,
        createdAt: session.createdAt,
      },
    });
    return { kind: "rotated", expiresAt };
  });

  if (outcome.kind === "invalid" || outcome.kind === "reused") {
    throw new HttpError(401, "Your session has expired. Sign in again.");
  }
  if (outcome.kind === "raced") return { token: null, expiresAt: null };
  return { token: replacementToken, expiresAt: outcome.expiresAt };
}
