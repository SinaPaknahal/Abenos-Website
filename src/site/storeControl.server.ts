import { cache } from "react";
import { database, databaseConfigured } from "./catalogue.server";
import { defaultSettings, type StoreSettings } from "./storeControl";

export const readStoreSettings = cache(async () => {
  if (!databaseConfigured()) return defaultSettings;
  try {
    const { rows } = await database().query<{ settings: StoreSettings }>("SELECT settings - ARRAY['seoKeywords','seoTasks','publishedProjects','paymentGateways'] AS settings FROM abnoos_store_control WHERE singleton");
    return { ...defaultSettings, ...rows[0]?.settings };
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") return defaultSettings;
    throw error;
  }
});
