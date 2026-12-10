function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsvString<T extends Record<string, unknown>>(
  rows: T[],
  columns?: Array<{ key: keyof T; label: string }>
): string {
  if (rows.length === 0) return "";
  const cols =
    columns ||
    (Object.keys(rows[0]!) as Array<keyof T>).map((k) => ({
      key: k,
      label: String(k),
    }));

  const header = cols.map((c) => escapeCsvCell(c.label)).join(",");
  const lines = rows.map((row) =>
    cols.map((c) => escapeCsvCell(row[c.key])).join(",")
  );
  return [header, ...lines].join("\r\n");
}

export function downloadCsv(filename: string, csvContent: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
