import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getProjects } from "@/lib/projects-db";
import { deleteProject } from "@/lib/actions";

export const metadata: Metadata = {
  title: "My Projects",
  description: "Owner dashboard for adding, editing, and deleting portfolio projects.",
};

export default function DashboardProjectsPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">My Projects</h2>
      <Suspense fallback={<div className="h-40 bg-gray-200 rounded-lg animate-pulse" />}>
        <ProjectTable />
      </Suspense>
    </div>
  );
}

async function ProjectTable() {
  const projects = await getProjects();

  if (projects.length === 0) {
    return <p className="text-gray-700">No projects yet. Add your first one above.</p>;
  }

  return (
    <ul className="divide-y divide-gray-200 border border-gray-200 rounded-lg">
      {projects.map((project) => (
        <li key={project.id} className="flex flex-wrap items-center gap-4 p-4">
          <div className="flex-1 min-w-0">
            <p className="font-semibold">{project.title}</p>
            <p className="text-sm text-gray-500">
              {project.type === "school" ? "School" : "Open Source"}
              {project.year_completed ? ` · ${project.year_completed}` : " · No year yet"}
            </p>
          </div>
          <Link href={`/dashboard/projects/${project.id}/edit`} className="text-blue-600 hover:underline">
            Edit<span className="sr-only"> {project.title}</span>
          </Link>
          <form action={deleteProject}>
            <input type="hidden" name="id" value={project.id} />
            <button type="submit" className="text-red-600 hover:underline">
              Delete<span className="sr-only"> {project.title}</span>
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
