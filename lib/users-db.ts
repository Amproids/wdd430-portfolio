import { sql } from "@vercel/postgres";

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const { rows } = await sql<User>`SELECT * FROM users WHERE email = ${email.toLowerCase()}`;
  return rows[0] ?? null;
}
