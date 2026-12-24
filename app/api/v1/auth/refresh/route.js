import { refreshAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { HttpError, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (request) => {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    throw new HttpError(403, "This session refresh request was rejected.");
  }
  const session = await refreshAdminSession(request);
  const response = Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  if (session.token && session.expiresAt) {
    setAdminSessionCookie(response, session.token, session.expiresAt);
  }
  return response;
});
