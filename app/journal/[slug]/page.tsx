import { cache } from "react";
import { pageSeo, readPublicSeo, siteOrigin } from "@/site/seo.server";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/site/CompanyPages";
import { journalSamples } from "@/site/journalSamples";
import { readJournal } from "@/site/journal.server";

export const dynamic = "force-dynamic";
const readPost = cache(async (slug: string) => {
  return journalSamples.find((entry) => entry.slug === slug) ?? (await readJournal()).find((entry) => entry.slug === slug);
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await readPost(slug);
  if (!post) return {};
  const path = "/journal/" + encodeURIComponent(slug) + "/";
  const fields = (await readPublicSeo())[path];
  return pageSeo(path, fields?.title || post.title, fields?.description || post.intro, fields);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const post = await readPost((await params).slug);
  if (!post) notFound();
  const origin = siteOrigin();
  const url = origin ? new URL("/journal/" + encodeURIComponent(post.slug) + "/", origin).href : undefined;
  const schema = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.intro, url };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /><JournalArticle post={post} /></>;
}
