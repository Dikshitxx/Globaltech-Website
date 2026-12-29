import { adminRoute, STAFF } from "@/lib/admin/http";
import { adminImageUploadPermission } from "@/lib/admin/upload-access";
import { enforceAdminImageUploadLimit } from "@/lib/rateLimit";
import { ingestImage } from "@/lib/admin/upload";

export const runtime = "nodejs";

const uploadNeed = async (request, context) => {
  const { module } = await context.params;
  const mode = new URL(request.url).searchParams.get("mode");
  return adminImageUploadPermission(module, mode) ?? STAFF;
};

export const POST = adminRoute(uploadNeed, async (request, _context, user) => {
  await enforceAdminImageUploadLimit(user.id);
  return ingestImage(request);
});
