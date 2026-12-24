import { notFound } from "next/navigation";
import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can, resourcePermission } from "@/lib/admin/permissions";
import AccessDenied from "@/components/admin/AccessDenied";
import { directory } from "@/lib/admin/directory";
import { categoryRows, listAdmin } from "@/lib/admin/queries";
import { AdminTable } from "@/components/admin/Table";
import { Action, Back, Heading, Notice } from "@/components/admin/Panel";
import CategoryTree from "@/components/admin/CategoryTree";
import { sectionCatalog } from "@/lib/admin/sections";

export default async function ResourcePage({ params, searchParams }) {
  const { resource } = await params;
  if (!Object.hasOwn(directory, resource)) notFound();
  const { access, allowed } = await pageGate(resourcePermission(resource, "list"));
  if (!allowed) return <AccessDenied inactive={!access.active} what={directory[resource].name.toLowerCase()} />;
  const creatable = can(access, resourcePermission(resource, "create"));
  const def = directory[resource],
    query = Object.fromEntries(Object.entries(await searchParams).filter(([, v]) => v !== ""));
  let data, options;
  if (resource === "categories") {
    const rows = JSON.parse(JSON.stringify(await categoryRows()));
    return (
      <>
        <Heading eyebrow={`Operations / ${def.group}`} title={def.name} description={def.intro}>
          {creatable && (
            <Action primary href="/admin/categories/new">
              New category
            </Action>
          )}
        </Heading>
        <CategoryTree rows={rows} />
      </>
    );
  }
  try {
    const [page, categories, sections] = await Promise.all([
      listAdmin(resource, { dir: def.asc ? "asc" : "desc", ...query }),
      resource === "products" ? categoryRows() : [],
      resource === "products" ? sectionCatalog() : null,
    ]);
    data = page;
    options = {
      categories,
      sections: sections && {
        id: sections.id,
        name: sections.name,
        values: sections.values.map(({ _count, ...v }) => ({ ...v, products: _count.sections })),
      },
    };
  } catch (e) {
    if (e.status !== 422 && e.name !== "ZodError") throw e;
  }
  return (
    <>
      {def.parent && <Back href={`/admin/${def.parent}`}>Back to {directory[def.parent].name.toLowerCase()}</Back>}
      <Heading eyebrow={`Operations / ${def.group}`} title={def.name} description={def.intro}>
        {def.create && creatable ? (
          <Action primary href={`/admin/${resource}/new`}>
            {`New ${def.one}`}
          </Action>
        ) : null}
      </Heading>
      {data ? (
        <AdminTable
          resource={resource}
          data={data}
          options={options}
          params={query}
          canBulk={can(access, "products.edit")}
        />
      ) : (
        <Notice>
          These filters aren’t valid for this table.{" "}
          <Link href={`/admin/${resource}`}>Reset filters</Link>
        </Notice>
      )}
    </>
  );
}
