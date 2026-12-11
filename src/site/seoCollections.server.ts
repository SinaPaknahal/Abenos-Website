import { readCatalogue } from "./catalogue.server";
import { readTaxonomy } from "./taxonomy.server";

export async function readSeoCollections() {
  const [categories, catalogue] = await Promise.all([readTaxonomy(), readCatalogue()]);
  const path = (kind: string, id: string) => "/collections/" + kind + "/" + encodeURIComponent(id) + "/";
  const brands = [...new Set(catalogue.map(({ brand }) => brand?.trim()).filter((brand): brand is string => !!brand && !/[\/\\]/.test(brand) && brand !== "." && brand !== ".."))];
  return [
    ...categories.map(({ id, name }) => ({ path: path("category", id), title: name, products: catalogue.filter(({ product }) => product.category === id) })),
    ...brands.map((brand) => ({ path: path("brand", brand), title: brand, products: catalogue.filter((entry) => entry.brand?.trim() === brand) })),
  ];
}
