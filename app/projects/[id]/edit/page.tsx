import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProjectForm from "@/components/ProjectForm";
import { updateProject } from "@/lib/actions";
import { getProjectById } from "@/lib/projects-db";

export default function EditProjectPage(props: { params: Promise<{ id: string }> }) {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Edit Project</h2>
      <Suspense fallback={<div className="h-96 max-w-xl bg-gray-200 rounded-lg animate-pulse" />}>
        <EditProjectForm params={props.params} />
      </Suspense>
    </div>
  );
}

async function EditProjectForm(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params.id;

  const project = Number.isInteger(Number(id)) ? await getProjectById(Number(id)) : null;
  if (!project) {
    notFound();
  }

  return <ProjectForm action={updateProject.bind(null, id)} project={project} submitLabel="Update Project" />;
}
