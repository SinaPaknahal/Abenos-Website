import { publicPageMetadata, readPublicSeo } from "@/site/seo.server";
import { AboutView } from "@/site/CompanyPages";

export default async function Page() {
  return <AboutView copy={(await readPublicSeo())["/about/"]} />;
}

export const generateMetadata = () => publicPageMetadata("/about/");
