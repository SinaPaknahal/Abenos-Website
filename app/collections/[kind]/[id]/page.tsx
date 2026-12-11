import Link from "next/link";
import { notFound } from "next/navigation";
import { readSeoCollections } from "@/site/seoCollections.server";
import { pageSeo, readPublicSeo } from "@/site/seo.server";

type Props = { params: Promise<{ kind: string; id: string }> };
async function collection(params: Props["params"]) {
  const { kind, id } = await params;
  return (await readSeoCollections()).find((entry) => entry.path === "/collections/" + kind + "/" + encodeURIComponent(id) + "/");
}

export async function generateMetadata({ params }: Props) {
  const entry = await collection(params);
  if (!entry) notFound();
  const fields = (await readPublicSeo())[entry.path];
  return pageSeo(entry.path, fields?.title || entry.title, fields?.description || entry.title, { ...fields, noindex: fields?.noindex || !entry.products.length });
}

export default async function Page({ params }: Props) {
  const entry = await collection(params);
  if (!entry) notFound();
  const fields = (await readPublicSeo())[entry.path];
  return <section className="container section">
    <h1>{entry.title}</h1>
    {fields?.intro && <p>{fields.intro}</p>}
    {entry.products.length ? <ul>{entry.products.map(({ product }) => <li key={product.slug}><Link href={"/products/" + encodeURIComponent(product.slug) + "/"}>{product.name}</Link></li>)}</ul> : <p>هنوز محصولی در این مجموعه منتشر نشده است.</p>}
    <Link href="/products/">مشاهدهٔ فروشگاه</Link>
  </section>;
}
