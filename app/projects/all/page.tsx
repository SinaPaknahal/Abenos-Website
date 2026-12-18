import { ProjectsView } from "@/site/ProjectsView";
import { readPublishedProjects } from "@/site/publishedProjects.server";

export default async function Page() {
  return <ProjectsView additions={await readPublishedProjects()} archive />;
}
