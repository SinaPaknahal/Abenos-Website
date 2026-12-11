import { publicPageMetadata } from "@/site/seo.server";
import { CatalogView } from "@/site/CatalogView";


export default function Page() {
  return <CatalogView />;
}

export const generateMetadata = () => publicPageMetadata("/products/");
