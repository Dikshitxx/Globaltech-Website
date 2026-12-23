import Link from "next/link";
import { ArrowDownUp, ChevronLeft, ChevronRight, ImageOff, Search } from "lucide-react";
import { directory, human, tableUrl } from "@/lib/admin/directory";
import { Action, Badge } from "./Panel";
import { BulkToolbar, RowCheck, SelectAll, SelectionScope } from "./ProductSelection";

const stack = (primary, secondary) => (
  <div className="ops-cell">
    <b>{primary}</b>
    <small>{secondary}</small>
  </div>
);
const flag = (visible) => <Badge value={visible ? "VISIBLE" : "HIDDEN"} />;

function columns(resource) {
  if (resource === "products")
    return [
      [
        "Image",
        "",
        (record) =>
          record.images?.[0] && /^\/(?![\\/])[^\\\s]*$/.test(record.images[0].url) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="ops-thumb" src={record.images[0].url} alt={record.images[0].alt || ""} loading="lazy" />
          ) : (
            <span className="ops-thumb ops-thumb-empty" aria-label="No image"><ImageOff size={16} /></span>
          ),
      ],
      ["Product", "name", (record) => stack(record.name, record.code || record.slug)],
      ["Category", "", (record) => record.category.name],
      [
        "Homepage sections",
        "",
        (record) =>
          record.sections?.length ? (
            <div className="ops-chips ops-chips-tight">
              {record.sections.map((section) => (
                <span className="ops-chip" key={section.value.id}>{section.value.value}</span>
              ))}
            </div>
          ) : <span className="ops-weak">—</span>,
      ],
      ["Status", "status", (record) => <Badge value={record.status} />],
    ];
  if (resource === "categories")
    return [
      ["Category", "name", (record) => stack(record.name, record.slug)],
      ["Position", "position", (record) => record.position],
      ["Visibility", "", (record) => flag(record.visible)],
    ];
  return [
    ["Banner", "title", (record) => stack(record.title, record.href)],
    ["Position", "position", (record) => record.position],
    ["Visibility", "", (record) => flag(record.visible)],
  ];
}

function Select({ name, label, options, value, all }) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value || ""}>
        {all && <option value="">{all}</option>}
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

export function AdminTable({ resource, data, params, options, canBulk = false }) {
  const definition = directory[resource];
  const sort = params.sort || definition.sorts[0];
  const direction = params.dir || (definition.asc ? "asc" : "desc");
  const cols = columns(resource);
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const href = (overrides) => tableUrl(resource, params, overrides);
  const bulk = resource === "products" && canBulk;
  const card = (
    <section className="ops-card">
      <div className="ops-cardhead">
        <div>
          <p className="ops-label">Records / content index</p>
          <h2>{definition.name}</h2>
        </div>
        <span className="ops-count">{data.total.toLocaleString("en")} records</span>
      </div>
      <form method="get" action={`/admin/${resource}`} className="ops-filters">
        <label className="ops-search">
          Search
          <div>
            <Search size={16} />
            <input name="q" maxLength={120} defaultValue={params.q} placeholder={`Search ${definition.name.toLowerCase()}…`} />
          </div>
        </label>
        {definition.status && (
          <Select
            name="status"
            label="Status"
            all="All statuses"
            value={params.status}
            options={definition.status.map((value) => [value, human(value)])}
          />
        )}
        {resource === "banners" && (
          <Select
            name="visible"
            label="Visibility"
            all="Any state"
            value={params.visible}
            options={[["1", "Visible"], ["0", "Hidden"]]}
          />
        )}
        {bulk && options.sections?.values.length > 0 && (
          <Select
            name="sectionId"
            label="Homepage section"
            all="Any section"
            value={params.sectionId}
            options={options.sections.values.map((section) => [section.id, section.value])}
          />
        )}
        {resource === "products" && (
          <Select
            name="categoryId"
            label="Category"
            all="All categories"
            value={params.categoryId}
            options={options.categories.map((category) => [
              category.id,
              `${"\u00a0\u00a0".repeat(category.depth || 0)}${category.depth ? "└ " : ""}${category.name}`,
            ])}
          />
        )}
        <Select name="sort" label="Sort by" value={sort} options={definition.sorts.map((key) => [key, human(key)])} />
        <Select
          name="dir"
          label="Direction"
          value={direction}
          options={[["asc", "Ascending"], ["desc", "Descending"]]}
        />
        <Select
          name="pageSize"
          label="Page size"
          value={data.pageSize}
          options={[...new Set([10, 20, 50, 100, data.pageSize])].sort((a, b) => a - b).map((count) => [count, count])}
        />
        <button className="ops-btn ops-primary">Apply</button>
        <Link className="ops-link" href={`/admin/${resource}`}>Reset</Link>
        {bulk && <BulkToolbar />}
      </form>
      {data.rows.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label={`${definition.name} results`}>
          <table>
            <thead>
              <tr>
                {bulk && <th className="ops-select-cell"><SelectAll /></th>}
                {cols.map(([label, key]) => (
                  <th key={label} aria-sort={key === sort ? direction === "asc" ? "ascending" : "descending" : undefined}>
                    {key ? (
                      <Link href={href({ sort: key, dir: key === sort && direction === "asc" ? "desc" : "asc", page: 1 })}>
                        {label} <ArrowDownUp size={12} />
                      </Link>
                    ) : label}
                  </th>
                ))}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((record) => (
                <tr key={record.id}>
                  {bulk && <td className="ops-select-cell" data-label="Select"><RowCheck id={record.id} name={record.name} /></td>}
                  {cols.map(([label, , cell]) => <td key={label} data-label={label}>{cell(record)}</td>)}
                  <td><Action href={`/admin/${resource}/${record.id}`}>{definition.create ? "Edit" : "View"}</Action></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">No matching records on this page. Try another filter or return to page one.</p>
      )}
      <footer className="ops-pager">
        <span>Page {data.page} / {pages}</span>
        <div>
          {data.page > 1 && <Link className="ops-btn" href={href({ page: data.page - 1 })}><ChevronLeft size={15} /> Previous</Link>}
          {data.page < pages && <Link className="ops-btn" href={href({ page: data.page + 1 })}>Next <ChevronRight size={15} /></Link>}
        </div>
      </footer>
    </section>
  );
  return bulk ? (
    <SelectionScope
      key={data.rows.map((record) => record.id).join("-")}
      ids={data.rows.map((record) => record.id)}
      sections={options.sections}
    >
      {card}
    </SelectionScope>
  ) : card;
}
