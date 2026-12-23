import Link from "next/link";
import { directory } from "@/lib/admin/directory";
import { can, resourcePermission } from "@/lib/admin/permissions";
import { adminSections } from "@/lib/admin/navigation";
import { Heading } from "./Panel";

/** Landing page for staff without dashboard access: where they can go, or why they can't yet. */
export default function Welcome({ user, access }) {
  const places = [
    ...Object.entries(directory)
      .filter(([key, d]) => !d.parent && can(access, resourcePermission(key, "list")))
      .map(([key, d]) => [`/admin/${key}`, d.name, d.intro]),
    ...adminSections.filter((s) => can(access, s.need)).map((s) => [s.href, s.name, s.intro]),
  ];
  return (
    <>
      <Heading eyebrow="Command / welcome" title={`Welcome, ${user.firstName}`} description={access.role ? `Role: ${access.role.name}${access.role.active ? "" : " (inactive)"}` : "No role assigned yet."} />
      {!access.active ? (
        <p className="ops-notice">Your staff account is inactive. Ask a staff manager to reactivate it.</p>
      ) : places.length ? (
        <div className="ops-welcome">
          {places.map(([href, name, intro]) => (
            <Link key={href} href={href} className="ops-card">
              <strong>{name}</strong>
              {intro && <small>{intro}</small>}
            </Link>
          ))}
        </div>
      ) : (
        <p className="ops-notice">
          {access.role && !access.role.active
            ? "Your role is currently inactive, so it grants no access."
            : "Your account doesn’t have any admin permissions yet. Ask an administrator to assign you a role."}{" "}
          You can still manage <Link href="/admin/profile">your profile and password</Link>.
        </p>
      )}
    </>
  );
}
