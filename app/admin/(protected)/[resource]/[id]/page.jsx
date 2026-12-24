import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { resourcePermission } from "@/lib/admin/permissions";
import AccessDenied from "@/components/admin/AccessDenied";
import { directory, moment } from "@/lib/admin/directory";
import { idSchema } from "@/lib/admin/policies";
import { categoryRows, readAdmin } from "@/lib/admin/queries";
import { Back, Heading } from "@/components/admin/Panel";
import Editor from "@/components/admin/Editor";

export default async function RecordPage({ params }) {
  const { resource, id } = await params;
  if (!Object.hasOwn(directory, resource)) notFound();
  const def = directory[resource],
    fresh = id === "new";
  if (def.custom || (fresh && !def.create) || (!fresh && !idSchema.safeParse(id).success))
    notFound();
  const { access, allowed } = await pageGate(resourcePermission(resource, fresh ? "create" : "read"));
  if (!allowed) return <AccessDenied inactive={!access.active} what={fresh ? `creating ${def.one}s` : `this ${def.one}`} />;
  let r;
  try {
    r = fresh ? null : JSON.parse(JSON.stringify(await readAdmin(resource, Number(id))));
  } catch (e) {
    if (e.status === 404) notFound();
    throw e;
  }
  const [categories] = await Promise.all([
    ["products", "categories"].includes(resource) ? categoryRows() : [],
  ]);
  const title = fresh
    ? `New ${def.one}`
    : r.name || r.title || def.one;
  return (
    <>
      <Back href={`/admin/${resource}`}>Back to {def.name.toLowerCase()}</Back>
      <Heading
        eyebrow={`${def.group} / ${def.one}`}
        title={title}
        description={fresh ? "Create a new website content record." : `Record #${id} · Updated ${moment(r.updatedAt)} NPT`}
      />
      <Editor
        key={`${resource}:${id}:${r?.updatedAt || ""}`}
        resource={resource}
        record={r}
        categories={JSON.parse(JSON.stringify(categories))}
      />
    </>
  );
}
