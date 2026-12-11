import { publicPageMetadata } from "@/site/seo.server";
import { JournalView } from "@/site/CompanyPages";
import { journalSamples } from "@/site/journalSamples";
import { readJournal } from "@/site/journal.server";

export const dynamic = "force-dynamic";
export default async function Page() {
  return <JournalView posts={[...await readJournal(), ...journalSamples]} />;
}

export const generateMetadata = () => publicPageMetadata("/journal/");
