import { ContactBlock } from "@/site/ContactBlock";
import { ContactFaq } from "@/site/CompanyHighlights";
import { publicPageMetadata } from "@/site/seo.server";

export const generateMetadata = () => publicPageMetadata("/contact/");

export default function Page() {
  return <><ContactBlock tone="plain" /><ContactFaq /></>;
}
