export function priorityQueue<T extends {
  entry: { path: string; type: "pages" | "taxonomy" | "products" | "journal"; featured?: boolean };
  flags: { canonical: boolean };
}>(rows: T[], limit = 5): T[] {
  const order = { pages: 0, taxonomy: 1, products: 2, journal: 3 };
  const ranked = [...rows].sort((a, b) =>
    Number(b.flags.canonical) - Number(a.flags.canonical) ||
    Number(b.entry.path === "/") - Number(a.entry.path === "/") ||
    Number(!!b.entry.featured) - Number(!!a.entry.featured) ||
    order[a.entry.type] - order[b.entry.type] ||
    (a.entry.path < b.entry.path ? -1 : Number(a.entry.path > b.entry.path)),
  );
  const urgent = ranked.filter(({ flags }) => flags.canonical);
  const seen = new Set(urgent.map(({ entry }) => entry.type));
  const diverse: T[] = [];
  const remaining: T[] = [];
  for (const row of ranked.filter(({ flags }) => !flags.canonical)) {
    if (row.entry.path === "/" || !seen.has(row.entry.type)) {
      diverse.push(row);
      seen.add(row.entry.type);
    } else {
      remaining.push(row);
    }
  }
  return [...urgent, ...diverse, ...remaining].slice(0, limit);
}
