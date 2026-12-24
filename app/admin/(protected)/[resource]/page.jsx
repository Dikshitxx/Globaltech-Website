import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, ImageOff, Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can, resourcePermission } from "@/lib/admin/permissions";
import AccessDenied from "@/components/admin/AccessDenied";
import { directory } from "@/lib/admin/directory";
import { categoryRows, listAdmin } from "@/lib/admin/queries";
import { AdminTable } from "@/components/admin/Table";
import { Action, Back, Badge, Heading, Notice } from "@/components/admin/Panel";
import CategoryTree from "@/components/admin/CategoryTree";
import { RowActions } from "@/components/admin/ContentAdmin";
import { listAdminProducts } from "@/lib/admin/product-content";

export default async function ResourcePage({ params, searchParams }) {
  const { resource } = await params;
  if (!Object.hasOwn(directory, resource)) notFound();
  const { access, allowed } = await pageGate(resourcePermission(resource, "list"));
  if (!allowed) return <AccessDenied inactive={!access.active} what={directory[resource].name.toLowerCase()} />;
  const creatable = can(access, resourcePermission(resource, "create"));
  const def = directory[resource],
    query = Object.fromEntries(Object.entries(await searchParams).filter(([, v]) => v !== ""));
  if (resource === "products") {
    const q = Array.isArray(query.q) ? query.q[0] : query.q || "";
    const status = ["published", "draft"].includes(query.status) ? query.status : "all";
    const categoryId = Array.isArray(query.categoryId) ? query.categoryId[0] : query.categoryId || "";
    const [products, categories] = await Promise.all([
      listAdminProducts({ q, status, categoryId }),
      categoryRows(),
    ]);
    const canEdit = can(access, "products.edit");
    const canPublish = can(access, "product.publish");
    const canDelete = can(access, "products.delete");
    return (
      <div className="ops-product-page">
        <Heading eyebrow="Website management / products" title="Products" description="Manage the software products shown across the GlobalTech website.">
          <span className="ops-actions">
            {can(access, "categories.view") && <Link className="ops-btn" href="/admin/categories">Manage categories</Link>}
            {creatable && <Link className="ops-btn ops-primary" href="/admin/products/new"><Plus size={15} aria-hidden /> New product</Link>}
          </span>
        </Heading>
        <form method="get" action="/admin/products" className="ops-filters">
          <label className="ops-search">Search<div><input name="q" maxLength={120} defaultValue={q} placeholder="Search products…" /></div></label>
          <label>Status<select name="status" defaultValue={status}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select></label>
          <label>Category<select name="categoryId" defaultValue={categoryId}><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{`${"  ".repeat(category.depth || 0)}${category.depth ? "└ " : ""}${category.name}`}</option>)}</select></label>
          <button className="ops-btn ops-primary" type="submit">Apply</button>
          <Link className="ops-link" href="/admin/products">Reset</Link>
        </form>
        {products.length ? (
          <div className="ops-scroll" tabIndex={0} role="region" aria-label="Products">
            <table>
              <thead><tr><th>Image</th><th>Product</th><th>Category</th><th>Status</th><th>Featured</th><th>Order</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((product, index) => {
                  const image = product.images[0];
                  return (
                    <tr key={product.id}>
                      <td data-label="Image">{image && /^\/(?![\\/])[^\\\s]*$/.test(image.src) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="ops-thumb" src={image.src} alt={image.alt || ""} loading="lazy" />
                      ) : <span className="ops-thumb ops-thumb-empty" aria-label="No product image"><ImageOff size={16} /></span>}</td>
                      <td data-label="Product"><span className="ops-content-title">{product.name}<small>/{product.slug}</small></span></td>
                      <td data-label="Category">{product.category.name}</td>
                      <td data-label="Status"><Badge value={product.published ? "LIVE" : "DRAFT"} label={product.published ? "Published" : "Draft"} /></td>
                      <td data-label="Featured">{product.featured ? "Yes" : "No"}</td>
                      <td data-label="Order">{product.position}</td>
                      <td data-label="Actions">
                        <span className="ops-actions">
                          <Link className="ops-btn" href={`/products/${product.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden /> Preview</Link>
                          <RowActions
                            endpoint={`admin/products/${product.id}`}
                            name={product.name}
                            published={product.published}
                            canPublish={canPublish}
                            canMove={canEdit}
                            move={{ up: index > 0, down: index < products.length - 1 }}
                            editHref={canEdit ? `/admin/products/${product.id}` : undefined}
                            canDelete={canDelete}
                          />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="ops-empty">No products match this filter.</p>}
      </div>
    );
  }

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
      [],
      null,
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
    if (e.status === 404) notFound();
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
