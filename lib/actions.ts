"use server";

import { z } from "zod";
import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn, signOut } from "@/auth";

// Server Actions can be called directly with an HTTP request, so every
// mutation checks for a signed-in owner here, not just in the UI.
async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("You must be signed in to change projects.");
  }
  return session;
}

/** After any change, refresh the public list and the owner dashboard. */
function refreshProjectPages() {
  revalidatePath("/projects");
  revalidatePath("/dashboard/projects");
}

export async function authenticate(prevState: string | undefined, formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard/projects",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return error.type === "CredentialsSignin"
        ? "Invalid email or password."
        : "Something went wrong. Please try again.";
    }
    throw error; // signIn redirects by throwing; let Next.js handle it
  }
}

export async function logOut() {
  await signOut({ redirectTo: "/" });
}

const currentYear = new Date().getFullYear();

const ProjectFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters."),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  technologies: z.string().trim().min(2, "Add at least one technology."),
  yearCompleted: z.coerce
    .number("Enter a year.")
    .int("Year must be a whole number.")
    .gte(2000, "Year must be 2000 or later.")
    .lte(currentYear, `Year cannot be greater than ${currentYear}.`),
  type: z.enum(["opensource", "school"], "Pick a project type."),
  link: z.union([z.literal(""), z.url("Link must be a full URL, like https://github.com/...")]),
});

type FieldName = keyof z.infer<typeof ProjectFormSchema>;

export type State = {
  errors?: Partial<Record<FieldName, string[]>>;
  message?: string | null;
  // What the user typed, so the form can be refilled after an error.
  values?: Partial<Record<FieldName, string>>;
};

function readForm(formData: FormData) {
  const get = (name: FieldName) => String(formData.get(name) ?? "");
  return {
    title: get("title"),
    description: get("description"),
    technologies: get("technologies"),
    // An empty box should fail as "Enter a year", not coerce to 0.
    yearCompleted: get("yearCompleted"),
    type: get("type"),
    link: get("link"),
  };
}

// Checks the form with Zod. Returns either clean data or the State to send back.
function validate(formData: FormData) {
  const values = readForm(formData);
  const parsed = ProjectFormSchema.safeParse({
    ...values,
    yearCompleted: values.yearCompleted === "" ? undefined : values.yearCompleted,
  });

  if (!parsed.success) {
    const state: State = {
      errors: z.flattenError(parsed.error).fieldErrors,
      message: "Missing or invalid fields. Please fix the errors below.",
      values,
    };
    return { state };
  }

  const { title, description, technologies, yearCompleted, type, link } = parsed.data;
  return {
    data: {
      title,
      description,
      yearCompleted,
      type,
      // "React, Next.js" becomes ["React", "Next.js"]
      technologies: technologies.split(",").map((t) => t.trim()).filter(Boolean),
      link: link || null,
    },
    values,
  };
}

export async function createProject(prevState: State, formData: FormData): Promise<State> {
  await requireOwnerSession();
  const result = validate(formData);
  if (!result.data) return result.state;
  const p = result.data;

  try {
    await sql`
      INSERT INTO projects (title, description, type, technologies, link, year_completed)
      VALUES (${p.title}, ${p.description}, ${p.type}, ${p.technologies as never}, ${p.link}, ${p.yearCompleted})
    `;
  } catch (error) {
    console.error("Error creating project:", error);
    return { message: "Database Error: Failed to create project.", values: result.values };
  }

  // redirect() works by throwing, so it stays outside the try/catch.
  refreshProjectPages();
  redirect("/dashboard/projects");
}

/** Bound to the project id on the edit page: updateProject.bind(null, id). */
export async function updateProject(id: string, prevState: State, formData: FormData): Promise<State> {
  await requireOwnerSession();
  const result = validate(formData);
  if (!result.data) return result.state;
  const p = result.data;

  try {
    await sql`
      UPDATE projects
      SET title = ${p.title}, description = ${p.description}, type = ${p.type},
          technologies = ${p.technologies as never}, link = ${p.link}, year_completed = ${p.yearCompleted}
      WHERE id = ${Number(id)}
    `;
  } catch (error) {
    console.error("Error updating project:", error);
    return { message: "Database Error: Failed to update project.", values: result.values };
  }

  refreshProjectPages();
  redirect("/dashboard/projects");
}

export async function deleteProject(formData: FormData) {
  await requireOwnerSession();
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

  refreshProjectPages();
}
