import { refreshAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { requireSameOrigin, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (request) => {
  requireSameOrigin(request, "This session refresh request was rejected.");
  const session = await refreshAdminSession(request);
  const response = Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  if (session.token && session.expiresAt) {
    setAdminSessionCookie(response, session.token, session.expiresAt);
  }
  return response;
});
