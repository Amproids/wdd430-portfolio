// Creates (or updates) the single portfolio owner account.
// Reads OWNER_EMAIL and OWNER_PASSWORD from .env.local, stores only a bcrypt hash.
// Run: node --env-file=.env.local scripts/seed-owner.mjs
import { sql } from "@vercel/postgres";
import bcrypt from "bcryptjs";

const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
const password = process.env.OWNER_PASSWORD;

if (!email || !password || password.length < 8) {
  console.error("Set OWNER_EMAIL and OWNER_PASSWORD (8+ characters) in .env.local first.");
  process.exit(1);
}

await sql`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  )
`;

const hash = await bcrypt.hash(password, 10);
await sql`
  INSERT INTO users (name, email, password_hash)
  VALUES ('Andrew Parry', ${email}, ${hash})
  ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
`;

console.log(`Owner account ready for ${email}. You can now remove OWNER_PASSWORD from .env.local.`);
