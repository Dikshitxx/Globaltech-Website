import { requireSameOrigin, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { requirePermission } from "./rbac.js";
export { STAFF } from "./rbac.js";

/** Every admin endpoint rechecks live privileges and disables shared caching.
 * `need` is required (deny by default): a permission key, keys (all), { any }, STAFF, or an async
 * function (req, ctx) returning one of those for operations whose permission depends on the request.
 * 401 = not signed in; 403 = signed in without permission (clients must not sign out on 403). */
export const adminRoute = (need, handler) => {
  if (need === undefined || typeof handler !== "function") throw new Error("adminRoute(need, handler): a permission is required");
  return route(async (req, ctx) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase())) {
      requireSameOrigin(req, "This admin request was rejected.");
    }
    const user = await requireUser(req, "ADMIN");
    const access = await requirePermission(user, typeof need === "function" ? await need(req, ctx, user) : need);
    const result = await handler(req, ctx, user, access);
    const response = result instanceof Response ? result : Response.json(result);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie, Authorization");
    return response;
  });
};

export function attachment(bytes, type, filename) {
  return new Response(bytes, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
