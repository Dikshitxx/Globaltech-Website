import { pageGate } from "@/lib/admin/access";
import AccessDenied from "@/components/admin/AccessDenied";
import { Back, Heading } from "@/components/admin/Panel";
import { StaffForm } from "@/components/admin/StaffForms";

export const metadata = { title: "New staff" };

export default async function NewStaffPage() {
  const { access, allowed } = await pageGate("staff.create");
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating staff" />;
  return (
    <>
      <Back href="/admin/staff">Back to admin staff</Back>
      <Heading eyebrow="Administration / staff" title="Create admin staff" description="The account starts with no permissions. Assign a role afterwards to give access." />
      <StaffForm />
    </>
  );
}
