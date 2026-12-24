import { adminPageUser } from "@/lib/admin/access";
import { Back, Heading } from "@/components/admin/Panel";
import { PasswordForm } from "@/components/admin/StaffForms";

export const metadata = { title: "Change password" };

export default async function PasswordPage() {
  await adminPageUser();
  return (
    <>
      <Back href="/admin/profile">Back to profile</Back>
      <Heading eyebrow="Operations / Account" title="Change password" description="Confirm your current password, then choose a new one." />
      <PasswordForm />
    </>
  );
}
