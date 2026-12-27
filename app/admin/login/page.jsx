import { redirect } from "next/navigation";
import Image from "next/image";
import { cookies } from "next/headers";
import { currentUser } from "@/lib/auth";
import { THEME_COOKIE, readTheme } from "@/lib/admin/preferences";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

function safeNext(value) {
  return typeof value === "string" && value.startsWith("/admin/") && !value.startsWith("//")
    ? value
    : "/admin";
}

export default async function AdminLoginPage({ searchParams }) {
  const params = await searchParams;
  const destination = safeNext(params?.next);
  if (await currentUser()) redirect(destination);
  const jar = await cookies();
  const theme = readTheme(jar.get(THEME_COOKIE)?.value);

  return (
    <main className="ops ops-login" data-theme={theme}>
      <section className="ops-login-card" aria-labelledby="admin-login-title">
        <Image src="/images/globaltech-logo.png" alt="GlobalTech" width={180} height={48} priority />
        <p className="ops-label">Secure administration</p>
        <h1 id="admin-login-title">Sign in to GlobalTech Admin</h1>
        <p className="ops-login-copy">Use your administrator account to continue.</p>
        <LoginForm destination={destination} initialTheme={theme} />
      </section>
    </main>
  );
}
