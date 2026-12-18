import { publicPageMetadata } from "@/site/seo.server";
import { ProjectHighlights } from "@/site/CompanyHighlights";
import { ProjectsView } from "@/site/ProjectsView";


import { readPublishedProjects } from "@/site/publishedProjects.server";

export default async function Page() {
  return <><ProjectsView additions={await readPublishedProjects()} /><ProjectHighlights /></>;
}

export const generateMetadata = () => publicPageMetadata("/projects/");
