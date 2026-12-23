import { redirect } from "next/navigation";
import Image from "next/image";
import { currentUser } from "@/lib/auth";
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

  return (
    <main className="ops-login">
      <section className="ops-login-card" aria-labelledby="admin-login-title">
        <Image src="/images/globaltech-logo.png" alt="GlobalTech" width={180} height={48} priority />
        <p className="ops-label">Secure administration</p>
        <h1 id="admin-login-title">Sign in to GlobalTech Admin</h1>
        <p className="ops-login-copy">Use your administrator account to continue.</p>
        <LoginForm destination={destination} />
      </section>
    </main>
  );
}
