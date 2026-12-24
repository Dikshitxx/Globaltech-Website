/** Return an id and all descendants in a flat parentId tree. */
export function descendantIds(rows, id) {
  const children = new Map();
  for (const row of rows) {
    const list = children.get(row.parentId) || [];
    list.push(row.id);
    children.set(row.parentId, list);
  }
  const found = new Set();
  const visit = (current) => {
    if (current == null || found.has(current)) return;
    found.add(current);
    for (const child of children.get(current) || []) visit(child);
  };
  visit(id);
  return found;
}

/** Sort category records depth-first and add the fields used by the admin tree controls. */
export function flattenTree(rows) {
  const children = new Map();
  for (const row of rows) {
    const list = children.get(row.parentId ?? null) || [];
    list.push(row);
    children.set(row.parentId ?? null, list);
  }
  const order = (a, b) => (a.position ?? 0) - (b.position ?? 0) || a.id - b.id;
  for (const list of children.values()) list.sort(order);
  const output = [];
  const seen = new Set();
  const visit = (row, depth, path) => {
    if (seen.has(row.id)) return;
    seen.add(row.id);
    const descendants = children.get(row.id) || [];
    output.push({ ...row, depth, path, childCount: descendants.length });
    for (const child of descendants) visit(child, depth + 1, [...path, row.name]);
  };
  for (const root of children.get(null) || []) visit(root, 0, []);
  for (const row of [...rows].sort(order)) visit(row, 0, []);
  return output;
}
