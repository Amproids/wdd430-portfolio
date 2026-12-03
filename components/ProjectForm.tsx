"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { State } from "@/lib/actions";
import type { Project } from "@/lib/projects-db";

const initialState: State = { message: null, errors: {} };

const inputClass =
  "w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

/** Error messages for one field. Always rendered so screen readers hear updates. */
function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  return (
    <div id={id} aria-live="polite" aria-atomic="true">
      {errors?.map((error) => (
        <p key={error} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ))}
    </div>
  );
}

export default function ProjectForm({
  action,
  project,
  submitLabel,
}: {
  action: (prevState: State, formData: FormData) => Promise<State>;
  project?: Project;
  submitLabel: string;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const errors = state.errors ?? {};

  // After a failed submit, show what the user typed; otherwise the saved project.
  const values = state.values ?? {
    title: project?.title ?? "",
    description: project?.description ?? "",
    technologies: project?.technologies.join(", ") ?? "",
    yearCompleted: project?.year_completed?.toString() ?? "",
    type: project?.type ?? "school",
    link: project?.link ?? "",
  };

  return (
    // The key remounts the form after each submit so the inputs show `values`.
    <form key={JSON.stringify(state)} action={formAction} className="max-w-xl space-y-4" noValidate>
      <div>
        <label htmlFor="title" className="block font-medium mb-1">Title</label>
        <input
          id="title"
          name="title"
          defaultValue={values.title}
          aria-describedby="title-error"
          aria-invalid={Boolean(errors.title)}
          className={inputClass}
        />
        <FieldError id="title-error" errors={errors.title} />
      </div>

      <div>
        <label htmlFor="description" className="block font-medium mb-1">Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={values.description}
          aria-describedby="description-error"
          aria-invalid={Boolean(errors.description)}
          className={inputClass}
        />
        <FieldError id="description-error" errors={errors.description} />
      </div>

      <div>
        <label htmlFor="technologies" className="block font-medium mb-1">Technologies (comma-separated)</label>
        <input
          id="technologies"
          name="technologies"
          defaultValue={values.technologies}
          aria-describedby="technologies-error"
          aria-invalid={Boolean(errors.technologies)}
          className={inputClass}
        />
        <FieldError id="technologies-error" errors={errors.technologies} />
      </div>

      <div>
        <label htmlFor="yearCompleted" className="block font-medium mb-1">Year Completed</label>
        <input
          id="yearCompleted"
          name="yearCompleted"
          type="number"
          min="2000"
          max="2099"
          step="1"
          placeholder="e.g. 2026"
          defaultValue={values.yearCompleted}
          aria-describedby="yearCompleted-error"
          aria-invalid={Boolean(errors.yearCompleted)}
          className={inputClass}
        />
        <FieldError id="yearCompleted-error" errors={errors.yearCompleted} />
      </div>

      <div>
        <label htmlFor="type" className="block font-medium mb-1">Type</label>
        <select
          id="type"
          name="type"
          defaultValue={values.type}
          aria-describedby="type-error"
          aria-invalid={Boolean(errors.type)}
          className={inputClass}
        >
          <option value="school">School</option>
          <option value="opensource">Open Source</option>
        </select>
        <FieldError id="type-error" errors={errors.type} />
      </div>

      <div>
        <label htmlFor="link" className="block font-medium mb-1">Link (optional)</label>
        <input
          id="link"
          name="link"
          type="url"
          defaultValue={values.link}
          aria-describedby="link-error"
          aria-invalid={Boolean(errors.link)}
          className={inputClass}
        />
        <FieldError id="link-error" errors={errors.link} />
      </div>

      <div aria-live="polite" aria-atomic="true">
        {state.message && <p className="text-sm text-red-600">{state.message}</p>}
      </div>

      <div className="flex gap-4 items-center">
        <button
          type="submit"
          disabled={isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isPending ? "Saving..." : submitLabel}
        </button>
        <Link href="/dashboard/projects" className="text-blue-600 hover:underline">Cancel</Link>
      </div>
    </form>
  );
}
