import ProjectForm from "@/components/ProjectForm";
import { createProject } from "@/lib/actions";

export default function CreateProjectPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Add a Project</h2>
      <ProjectForm action={createProject} submitLabel="Save Project" />
    </div>
  );
}
