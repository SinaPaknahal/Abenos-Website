import { notFound } from "next/navigation";
import { ProjectDetails } from "@/site/ProjectsView";
import { readPublishedProjects } from "@/site/publishedProjects.server";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = (await readPublishedProjects()).find(item => item.id === id);
  if (!project) notFound();
  return <ProjectDetails project={project} />;
}
