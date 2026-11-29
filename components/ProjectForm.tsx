import Link from "next/link";
import type { Project } from "@/lib/projects-db";

const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2";

export default function ProjectForm({
  action,
  project,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  project?: Project;
  submitLabel: string;
}) {
  return (
    <form action={action} className="max-w-xl space-y-4">
      <div>
        <label htmlFor="title" className="block font-medium mb-1">Title</label>
        <input id="title" name="title" required minLength={2} defaultValue={project?.title} className={inputClass} />
      </div>

      <div>
        <label htmlFor="description" className="block font-medium mb-1">Description</label>
        <textarea
          id="description"
          name="description"
          required
          minLength={10}
          rows={4}
          defaultValue={project?.description}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="technologies" className="block font-medium mb-1">Technologies (comma-separated)</label>
        <input
          id="technologies"
          name="technologies"
          required
          defaultValue={project?.technologies.join(", ")}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="type" className="block font-medium mb-1">Type</label>
        <select id="type" name="type" defaultValue={project?.type ?? "school"} className={inputClass}>
          <option value="school">School</option>
          <option value="opensource">Open Source</option>
        </select>
      </div>

      <div>
        <label htmlFor="link" className="block font-medium mb-1">Link (optional)</label>
        <input id="link" name="link" type="url" defaultValue={project?.link ?? ""} className={inputClass} />
      </div>

      <div className="flex gap-4 items-center">
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          {submitLabel}
        </button>
        <Link href="/projects" className="text-blue-600 hover:underline">Cancel</Link>
      </div>
    </form>
  );
}
