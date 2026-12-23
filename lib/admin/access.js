import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { adminAccess, allows } from "./rbac.js";

// Layouts can persist across navigation: check at each server data boundary too.
export const adminPageUser = cache(async () => {
  const user = await currentUser();
  if (!user) redirect("/admin/login?next=%2Fadmin");
  if (user.role !== "ADMIN") notFound();
  return user;
});
/** Live permissions for this render (one query per request). */
export const adminPageAccess = cache(async () => adminAccess((await adminPageUser()).id));

/** Page gate: `{ user, access, allowed }`. Pages render <AccessDenied/> rather than redirecting,
 * so a missing permission never looks like (or causes) a sign-out. */
export async function pageGate(need) {
  const [user, access] = await Promise.all([adminPageUser(), adminPageAccess()]);
  return { user, access, allowed: allows(access, need) };
}
/** Serializable subset for client components. */
export const clientAccess = (a) => ({ superAdmin: a.superAdmin, active: a.active, role: a.role?.name ?? null, permissions: a.permissions });
