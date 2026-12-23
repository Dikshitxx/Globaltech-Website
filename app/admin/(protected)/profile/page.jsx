import Link from "next/link";
import { adminPageAccess, adminPageUser } from "@/lib/admin/access";
import { prisma } from "@/lib/prisma";
import { profileSelect } from "@/lib/admin/profile";
import { Heading } from "@/components/admin/Panel";
import ProfilePhoto from "@/components/admin/ProfilePhoto";
import { ProfileDetailsForm } from "@/components/admin/StaffForms";

export const metadata = { title: "Profile" };

export default async function AdminProfilePage() {
  const { id } = await adminPageUser();
  const access = await adminPageAccess();
  const user = await prisma.user.findUniqueOrThrow({ where: { id }, select: profileSelect });
  const joined = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "Asia/Kathmandu",
  }).format(user.createdAt);
  return (
    <>
      <Heading
        eyebrow="Operations / Account"
        title="Profile"
        description="Your details, profile photo and password."
      />
      <div className="ops-profile-page">
        <section className="ops-card">
          <p className="ops-label">Profile photo</p>
          <ProfilePhoto
            user={{
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              avatarUrl: user.avatarUrl,
            }}
          />
        </section>
        <section className="ops-card">
          <p className="ops-label">Signed-in administrator</p>
          <h2>
            {user.firstName} {user.lastName}
          </h2>
          <dl className="ops-facts">
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Phone</dt>
            <dd>{user.phone}</dd>
            <dt>Access</dt>
            <dd>{access.superAdmin ? "Super Admin" : access.role ? `${access.role.name}${access.role.active ? "" : " (inactive)"}` : "No role assigned"}</dd>
            <dt>Member since</dt>
            <dd>{joined}</dd>
          </dl>
          <p className="ops-help">
            <Link className="ops-link" href="/admin/profile/password">
              Change password
            </Link>
          </p>
        </section>
      </div>
      <ProfileDetailsForm
        user={{ firstName: user.firstName, lastName: user.lastName, email: user.email, countryCode: user.countryCode, number: user.number }}
      />
    </>
  );
}
