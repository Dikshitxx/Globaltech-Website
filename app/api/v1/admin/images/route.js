import { adminRoute, STAFF } from "@/lib/admin/http";
import { ingestImage } from "@/lib/admin/upload";

export const runtime = "nodejs";

export const POST = adminRoute(STAFF, async (request) => ingestImage(request));
