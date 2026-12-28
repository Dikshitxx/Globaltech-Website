function csvCell(value) {
  let text = value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function newsletterCsv(rows) {
  const lines = [
    ["ID", "Email", "Status", "Subscribed at", "Confirmed at", "Unsubscribed at"],
    ...rows.map((row) => [row.id, row.email, row.status, row.createdAt, row.confirmedAt, row.unsubscribedAt]),
  ].map((row) => row.map(csvCell).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}
