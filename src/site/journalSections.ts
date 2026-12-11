export function journalBlocks(body: string) {
  return body.split(/\n\s*\n/).flatMap((paragraph) => {
    const [first, ...rest] = paragraph.trim().split(/\r?\n/);
    if (!first) return [];
    const explicit = first.match(/^##\s+(.+?)\s*$/);
    const numbered = /^(?:[۰-۹٠-٩0-9]+[.)،](?:\s+|(?=\p{L}))|جمع‌بندی(?:\s|$))/u.test(first);
    const heading = explicit?.[1] ?? (numbered && first.length <= 110 ? first : null);
    return [{ heading, text: heading ? rest.join("\n") : paragraph.trim() }];
  });
}

export function journalHeadings(body: string) {
  return journalBlocks(body).flatMap(({ heading }) => heading ? [heading] : []);
}
