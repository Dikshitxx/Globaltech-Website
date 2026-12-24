import Link from "next/link";
import { ShieldAlert } from "lucide-react";

/** Shown (with HTTP 200 inside the admin shell) when signed-in staff lack a permission. */
export default function AccessDenied({ inactive = false, what = "this page" }) {
  return (
    <section className="ops-card ops-denied" role="alert">
      <ShieldAlert size={28} aria-hidden />
      <p className="ops-label">Access / restricted</p>
      <h1>{inactive ? "Your staff account is inactive" : "You don’t have access to " + what}</h1>
      <p>
        {inactive
          ? "Ask a staff manager to reactivate your account."
          : "Your role doesn’t include this permission. Ask an administrator who manages roles if you need it."}
      </p>
      <div className="ops-actions">
        <Link className="ops-btn" href="/admin">
          Back to overview
        </Link>
        <Link className="ops-btn" href="/admin/profile">
          My profile
        </Link>
      </div>
    </section>
  );
}
