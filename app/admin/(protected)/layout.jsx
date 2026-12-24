import { cookies } from "next/headers";
import AdminFrame from "@/components/admin/AdminFrame";
import SessionKeeper from "@/components/admin/SessionKeeper";
import { adminPageAccess, adminPageUser, clientAccess } from "@/lib/admin/access";
import { NAV_COOKIE, THEME_COOKIE, readCollapsed, readTheme } from "@/lib/admin/preferences";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }) {
  const [user, access] = await Promise.all([adminPageUser(), adminPageAccess()]);
  const jar = await cookies();
  const profile = {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
  };
  return (
    <AdminFrame
      user={profile}
      access={clientAccess(access)}
      theme={readTheme(jar.get(THEME_COOKIE)?.value)}
      collapsed={readCollapsed(jar.get(NAV_COOKIE)?.value)}
    >
      <SessionKeeper />
      {children}
    </AdminFrame>
  );
}
