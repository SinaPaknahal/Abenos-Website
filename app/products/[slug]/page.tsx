import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readCatalogue } from "@/site/catalogue.server";
import { ProductView } from "@/site/ProductView";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = (await readCatalogue()).find(({ product }) => product.slug === slug);
  return entry ? { title: entry.seoTitle || entry.product.name, description: entry.seoDescription || entry.product.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await readCatalogue()).some(({ product }) => product.slug === slug)) notFound();
  return <ProductView slug={slug} />;
}
