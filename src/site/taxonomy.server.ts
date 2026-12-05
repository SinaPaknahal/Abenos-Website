import { cache } from "react";
import type { PoolClient } from "pg";
import { categories, type Category } from "@/content/products";
import { database, databaseConfigured } from "./catalogue.server";

export async function loadTaxonomy(client: Pick<ReturnType<typeof database>, "query">) {
  const { rows } = await client.query<{ categories: Category[] }>("SELECT categories FROM abnoos_taxonomy WHERE singleton");
  return rows[0]?.categories ?? categories;
}

export const readTaxonomy = cache(async () => databaseConfigured() ? loadTaxonomy(database()) : categories);

export async function writeClassifiedProduct(category: string, sub: string, write: (client: PoolClient) => Promise<boolean>) {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE abnoos_taxonomy IN SHARE MODE");
    const taxonomy = await loadTaxonomy(client);
    const exists = taxonomy.some((item) => item.id === category && item.subs.some((entry) => entry.id === sub));
    const result = exists ? await write(client) : false;
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}
