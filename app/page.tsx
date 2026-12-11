import { publicPageMetadata } from "@/site/seo.server";
import { ImmersiveHome } from "@/templates/immersive/Home";

export default function Page() {
  return <ImmersiveHome />;
}

export const generateMetadata = () => publicPageMetadata("/");
