import { access } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { HttpError, parse } from "@/lib/api";
import { saveProfile } from "@/lib/account";
import { audit } from "./rbac.js";

/** Only images produced by the admin upload pipeline (`ingestImage`) may become an avatar. */
export const MEDIA_URL = /^\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
export const profileSelect = { id: true, firstName: true, lastName: true, email: true, countryCode: true, number: true, phone: true, role: true, avatarUrl: true, createdAt: true };

/** @param {string|null} url */
export async function checkUpload(url) {
  if (!url) return;
  try {
    await access(path.join(process.cwd(), "public", "uploads", path.basename(url)));
  } catch {
    throw new HttpError(422, "That image is no longer available.", { avatarUrl: ["Upload the image again."] });
  }
}
const avatarBody = z.object({ avatarUrl: z.string().regex(MEDIA_URL, "Upload the image first.").nullable() }).strict();
const detailsBody = z.object({ firstName: z.string().max(191), lastName: z.string().max(191), countryCode: z.string().max(191), number: z.string().max(191) }).strict();

/** Set or clear the signed-in administrator's profile image. @param {number} userId @param {unknown} input */
export async function saveAvatar(userId, input) {
  const { avatarUrl } = parse(avatarBody, input);
  await checkUpload(avatarUrl);
  return prisma.user.update({ where: { id: userId }, data: { avatarUrl }, select: profileSelect });
}

/** Self-service profile: photo, or name and phone (validated by the storefront account rules).
 * Email (the sign-in identity), status, role and Super Admin access are managed elsewhere. */
export async function saveOwnProfile(user, input, req) {
  if (input && typeof input === "object" && "avatarUrl" in input) {
    const saved = await saveAvatar(user.id, input);
    await audit(prisma, { actor: user, req, action: "profile.photo", targetType: "staff", targetId: user.id, summary: saved.avatarUrl ? "Changed own profile photo" : "Removed own profile photo" });
    return saved;
  }
  await saveProfile(user.id, parse(detailsBody, input));
  await audit(prisma, { actor: user, req, action: "profile.update", targetType: "staff", targetId: user.id, summary: "Updated own name/phone" });
  return prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: profileSelect });
}
