import bcrypt from "bcryptjs";
import { access } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { lockRow } from "@/lib/database-locks";
import { HttpError, parse } from "@/lib/api";
import { saveProfile } from "@/lib/account";
import { sessionHashFromRequest } from "@/lib/auth";
import { formValidation } from "@/lib/validation/formValidation";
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
  const details = parse(detailsBody, input);
  const check = formValidation.profile.validate({ ...details, email: user.email });
  if (!check.valid) throw new HttpError(422, "Check the submitted information.", check.errors);
  await saveProfile(user.id, check.data);
  await audit(prisma, { actor: user, req, action: "profile.update", targetType: "staff", targetId: user.id, summary: "Updated own name/phone" });
  return prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: profileSelect });
}

/** Change the signed-in staff password, keeping this session and revoking every other one. */
export async function changeOwnPassword(user, request, input, req = request) {
  const check = formValidation.reset.validate(input);
  if (!check.valid) throw new HttpError(422, "Check the submitted information.", check.errors);
  if (!check.data.currentPassword) {
    throw new HttpError(422, "Enter your current password.", { currentPassword: ["Enter your current password."] });
  }
  const currentSessionHash = sessionHashFromRequest(request);
  if (!currentSessionHash) throw new HttpError(401, "Sign in to continue.");

  const newPasswordHash = await bcrypt.hash(check.data.password, 12);
  await prisma.$transaction(async (tx) => {
    await lockRow(tx, "user", user.id);
    const account = await tx.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!account || !(await bcrypt.compare(check.data.currentPassword, account.passwordHash))) {
      throw new HttpError(422, "The current password is incorrect.", { currentPassword: ["The current password is incorrect."] });
    }
    await tx.user.update({ where: { id: user.id }, data: { passwordHash: newPasswordHash } });
    await tx.refreshToken.updateMany({
      where: { userId: user.id, hash: { not: currentSessionHash }, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await audit(tx, { actor: user, req, action: "profile.password", targetType: "staff", targetId: user.id, summary: "Changed own password" });
  });
  return { message: "Password updated. Other devices have been signed out." };
}
