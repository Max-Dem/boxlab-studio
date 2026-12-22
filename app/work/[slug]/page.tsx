import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS, getNextProject, getProjectBySlug } from "@/data/projects";
import CaseDetail from "@/components/case/CaseDetail";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Кейс не найден" };
  return {
    title: `${project.title} — ${project.subtitle}`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const nextProject = getNextProject(project.slug);
  return <CaseDetail key={project.slug} project={project} nextProject={nextProject} />;
}
