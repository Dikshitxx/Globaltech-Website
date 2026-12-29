import { adminRoute } from "@/lib/admin/http";
import { HttpError } from "@/lib/api";
import { ingestImage } from "@/lib/admin/upload";
import { enforceAdminImageUploadLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

export const POST = adminRoute((request) => {
  const mode = new URL(request.url).searchParams.get("mode");
  if (mode !== "create" && mode !== "edit") throw new HttpError(422, "Choose whether you are creating or editing a team profile.");
  return mode === "create" ? "team.create" : "team.edit";
}, async (request, _context, user) => {
  await enforceAdminImageUploadLimit(user.id);
  return ingestImage(request);
});
