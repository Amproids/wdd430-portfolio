"use server";

import { z } from "zod";
import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const ProjectFormSchema = z.object({
  title: z.string().trim().min(2, "Title needs at least 2 characters."),
  description: z.string().trim().min(10, "Description needs at least 10 characters."),
  technologies: z.string().trim().min(2, "List at least one technology."),
  type: z.enum(["opensource", "school"]),
  link: z.union([z.literal(""), z.url("Link must be a full URL.")]),
});

// FormData values can be missing or the wrong type, so check them first.
function parseProjectForm(formData: FormData) {
  const parsed = ProjectFormSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    technologies: formData.get("technologies"),
    type: formData.get("type"),
    link: formData.get("link") ?? "",
  });

  if (!parsed.success) {
    throw new Error("Invalid project input.");
  }

  const { title, description, technologies, type, link } = parsed.data;
  return {
    title,
    description,
    type,
    // "React, Next.js" becomes ["React", "Next.js"]
    technologies: technologies.split(",").map((t) => t.trim()).filter(Boolean),
    link: link || null,
  };
}

export async function createProject(formData: FormData) {
  const p = parseProjectForm(formData);

  try {
    await sql`
      INSERT INTO projects (title, description, type, technologies, link)
      VALUES (${p.title}, ${p.description}, ${p.type}, ${p.technologies as never}, ${p.link})
    `;
  } catch (error) {
    console.error("Error creating project:", error);
    throw new Error("Failed to create project. Please try again later.");
  }

  // redirect() works by throwing, so it stays outside the try/catch.
  revalidatePath("/projects");
  redirect("/projects");
}

export async function updateProject(id: string, formData: FormData) {
  const p = parseProjectForm(formData);

  try {
    await sql`
      UPDATE projects
      SET title = ${p.title}, description = ${p.description}, type = ${p.type},
          technologies = ${p.technologies as never}, link = ${p.link}
      WHERE id = ${Number(id)}
    `;
  } catch (error) {
    console.error("Error updating project:", error);
    throw new Error("Failed to update project. Please try again later.");
  }

  // redirect() works by throwing, so it stays outside the try/catch.
  revalidatePath("/projects");
  redirect("/projects");
}

export async function deleteProject(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) {
    throw new Error("Invalid project id.");
  }

  try {
    await sql`DELETE FROM projects WHERE id = ${id}`;
  } catch (error) {
    console.error("Error deleting project:", error);
    throw new Error("Failed to delete project. Please try again later.");
  }

  revalidatePath("/projects");
}
