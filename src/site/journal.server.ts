import { database, databaseConfigured } from "./catalogue.server";
import { journalSamples } from "./journalSamples";

export type JournalPost = { slug: string; title: string; intro: string; body: string; image: boolean; editorial?: { images?: { src: string; section: number; alt: string }[]; sources?: string[] } };

export async function readJournal(): Promise<JournalPost[]> {
  if (!databaseConfigured()) return [];
  return (await database().query<JournalPost>(
    "SELECT slug,title,intro,body,image IS NOT NULL AS image,editorial FROM abnoos_journal WHERE published ORDER BY created_at DESC"
  )).rows;
}

export async function readJournalSeoEntries() {
  return [...await readJournal(), ...journalSamples].map(({ slug, title, intro }) => ({
    path: "/journal/" + encodeURIComponent(slug) + "/", title, description: intro,
  }));
}
