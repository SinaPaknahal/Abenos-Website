import { cache } from "react";
import { Pool, type PoolClient } from "pg";
import type { SeoFields } from "./seo";
import { products, type Product } from "@/content/products";

export type ProductEdit = Pick<Product, "name" | "summary" | "description" | "price" | "stock"> & {
  sourceUrl?: string;
  seoOptions?: SeoFields;
  seoTitle?: string;
  publicFields?: Partial<Pick<Product, "category" | "sub" | "sku" | "latin" | "specs" | "features" | "applications" | "related" | "images" | "featured" | "priceFrom">>;
  oldPrice?: number | null;
  quantity?: number | null;
  minimumStock?: number | null;
  brand?: string;
  partNumber?: string;
  status?: "published" | "draft" | "archived";
  seoDescription?: string;
  imageAlt?: Product["imageAlt"];
};
type EditRow = { slug: string; fields: Partial<ProductEdit> & { created?: Product } };

let pool: Pool | undefined;
export const databaseConfigured = () => Boolean(process.env.DATABASE_URL);
export function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing");
  return pool ??= new Pool({ connectionString, max: 4, connectionTimeoutMillis: process.env.NODE_ENV === "development" ? 30000 : 5000 });
}

export const readCatalogue = cache(async (includeHidden = false, client?: PoolClient) => {
  const rows = databaseConfigured()
    ? (await (client ?? database()).query<EditRow>("SELECT slug, fields FROM abnoos_product_edits")).rows
    : [];
  const edits = new Map(rows.map(({ slug, fields }) => [slug, fields]));
  const allProducts = [...products, ...rows.flatMap(({ fields }) => fields.created ? [fields.created] : [])];
  return allProducts.flatMap((product) => {
    const { seoTitle, seoDescription, seoOptions, created, publicFields, oldPrice, quantity, minimumStock, brand, partNumber, status = "published", ...fields } = edits.get(product.slug) ?? {};
    if (!includeHidden && status !== "published") return [];
    const updated = { ...product, ...publicFields, ...fields, availableQuantity: quantity ?? undefined, oldPrice: oldPrice === undefined ? product.oldPrice : oldPrice ?? undefined };
    if (updated.oldPrice != null && updated.oldPrice <= updated.price) delete updated.oldPrice;
    return [{ product: updated, seoTitle, seoDescription, seoOptions, quantity, minimumStock, brand, partNumber, status }];
  });
});

export async function saveProduct(slug: string, fields: ProductEdit, client?: PoolClient) {
  await (client ?? database()).query(
    "INSERT INTO abnoos_product_edits (slug, fields) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET fields = abnoos_product_edits.fields || EXCLUDED.fields",
    [slug, fields]
  );
}

export async function insertProduct(product: Product, fields: ProductEdit, client?: PoolClient) {
  const result = await (client ?? database()).query(
    "INSERT INTO abnoos_product_edits (slug, fields) VALUES ($1, $2) ON CONFLICT (slug) DO NOTHING",
    [product.slug, { ...fields, created: product }]
  );
  return result.rowCount === 1;
}
