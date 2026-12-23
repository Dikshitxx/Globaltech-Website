import bcrypt from "bcryptjs";
import { z } from "zod";
import { createAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { HttpError, json, parse, route } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";

export const runtime = "nodejs";

const bodySchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
}).strict();
const DUMMY_PASSWORD_HASH = "$2b$12$mG25lTrXcCiL7LUtUFuIj.SP6tQZ9f9.KY72fHTV6Vy0KTh8pHffS";

function requireSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    throw new HttpError(403, "This sign-in request was rejected.");
  }
}

function hasDatabaseCredentials() {
  try {
    const url = new URL(process.env.DATABASE_URL);
    return Boolean(
      url.username &&
        url.password &&
        url.username.toLowerCase() !== "username" &&
        url.password.toLowerCase() !== "password",
    );
  } catch {
    return false;
  }
}

export const POST = route(async (request) => {
  requireSameOrigin(request);
  if (!hasDatabaseCredentials()) {
    throw new HttpError(503, "Set valid PostgreSQL credentials in .env before signing in. The example values are placeholders.");
  }
  const data = parse(bodySchema, await json(request));
  const email = data.email.toLowerCase();
  const ipKey = rateLimitKey(`admin-login:ip:${clientIp(request)}`);
  const emailKey = rateLimitKey(`admin-login:email:${email}`);
  await enforceRateLimit(ipKey, 30, 15 * 60 * 1000);
  await enforceRateLimit(emailKey, 10, 15 * 60 * 1000);

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      isSuperAdmin: true,
      staffActive: true,
      isVerified: true,
      sessionVersion: true,
      deletedAt: true,
    },
  });
  const validPassword = await bcrypt.compare(data.password, user?.passwordHash || DUMMY_PASSWORD_HASH);
  if (!validPassword || !user || user.role !== "ADMIN" || !user.staffActive || !user.isVerified || user.deletedAt) {
    throw new HttpError(401, "Email or password is incorrect.");
  }

  const session = await createAdminSession(user);
  const response = Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  setAdminSessionCookie(response, session.token, session.expiresAt);
  return response;
});
