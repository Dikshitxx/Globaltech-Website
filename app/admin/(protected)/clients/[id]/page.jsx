import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { clientIdSchema } from "@/lib/admin/client-policies";
import { getAdminClient } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ClientForm from "@/components/admin/ClientForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit client" };
export const dynamic = "force-dynamic";

export default async function EditClient({ params }) {
  const { access, allowed } = await pageGate("clients.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="viewing clients" />;
  const { id: rawId } = await params;
  const parsedId = clientIdSchema.safeParse(rawId);
  if (!parsedId.success) notFound();
  let client;
  try {
    client = await getAdminClient(parsedId.data);
  } catch (error) {
    if (error?.status === 404) notFound();
    throw error;
  }
  return (
    <>
      <Back href="/admin/clients">Back to clients</Back>
      <Heading eyebrow="Website management / clients" title={client.name} description={`Edit this client logo record. Display order: ${client.position}.`} />
      <ClientForm
        initial={JSON.parse(JSON.stringify(client))}
        canSave={can(access, "clients.edit")}
        canStatus={can(access, "clients.status")}
        canDelete={can(access, "clients.delete")}
      />
    </>
  );
}
