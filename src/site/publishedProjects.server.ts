import { database, databaseConfigured } from "./catalogue.server";
import { projects } from "@/content/site";

export type PublishedProject = {
  id: string; title: string; description: string; category?: string; details?: string; images?: string[];
  layout?: "featured" | "water" | "industrial"; capacity?: string; capacityDetails?: string;
};

export const initialProjects: PublishedProject[] = [
  {
    id: "sehat", title: projects[0].name, layout: "featured", category: "اسمز معکوس صنعتی",
    description: "آبنوس پالایش برای شرکت صحت یک سامانهٔ تصفیهٔ آب صنعتی به روش اسمز معکوس طراحی، نصب و راه‌اندازی کرد. این سامانه از دو دستگاه متصل به هم تشکیل شده است.",
    details: "در طراحی سامانه‌های اسمز معکوس صنعتی، منبع و کیفیت آب ورودی در انتخاب پیش‌تصفیه و ممبران نقش دارند. پیش‌تصفیه متناسب با آب ورودی، احتمال گرفتگی و رسوب روی ممبران را کاهش می‌دهد.",
    capacity: "۶۰ مترمکعب در ساعت", capacityDetails: "دو دستگاه متصل، هرکدام ۳۰ مترمکعب در ساعت",
    images: ["/projects/sehat-overview.jpg", "/projects/sehat-installation.jpg"],
  },
  { id: "nehbandan", title: projects[1].name, description: projects[1].description, category: "خراسان جنوبی", layout: "water" },
  { id: "razi", title: projects[2].name, description: projects[2].description, category: "ساخت، مالکیت و بهره‌برداری", layout: "industrial" },
];

export async function readPublishedProjects() {
  if (!databaseConfigured()) return initialProjects;
  const { rows } = await database().query<{ projects: PublishedProject[]; initialized: boolean }>(
    "SELECT settings->'publishedProjects' AS projects, settings->'managedLegacyProjects' = 'true'::jsonb AS initialized FROM abnoos_store_control WHERE singleton",
  );
  const stored = rows[0]?.projects ?? [];
  return rows[0]?.initialized ? stored : [...stored, ...initialProjects];
}
