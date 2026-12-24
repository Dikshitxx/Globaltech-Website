import { clearAdminSessionCookie, revokeAdminSession } from "@/lib/auth";
import { HttpError, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (request) => {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    throw new HttpError(403, "This sign-out request was rejected.");
  }
  if (!process.env.DATABASE_URL && request.headers.get("cookie")) {
    throw new HttpError(503, "Sign-out could not revoke the server session because DATABASE_URL is not configured.");
  }
  await revokeAdminSession(request);
  const response = Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  clearAdminSessionCookie(response);
  return response;
});
