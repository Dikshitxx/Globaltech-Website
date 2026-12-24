import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminClients } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ClientForm from "@/components/admin/ClientForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New client" };
export const dynamic = "force-dynamic";

export default async function NewClient() {
  const { access, allowed } = await pageGate(["clients.view", "clients.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating clients" />;
  const clients = await listAdminClients();
  const position = Math.max(0, ...clients.map((client) => Number(client.position) || 0)) + 10;
  return (
    <>
      <Back href="/admin/clients">Back to clients</Back>
      <Heading eyebrow="Website management / clients" title="New client" description="Add a company name and logo, then choose where it appears on the website." />
      <ClientForm
        initial={{ position, active: false, featured: false, onClientsPage: true }}
        canSave
        canStatus={can(access, "clients.status")}
        canDelete={false}
      />
    </>
  );
}
