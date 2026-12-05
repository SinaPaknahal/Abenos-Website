import type { Metadata } from "next";
import { ProjectsView } from "@/site/ProjectsView";

export const metadata: Metadata = { title: "پروژه‌ها" };

export default function Page() {
  return <ProjectsView />;
}
