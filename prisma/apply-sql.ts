import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const sql = neon(process.env.DATABASE_URL!);
const script = readFileSync(join("prisma", "init.sql"), "utf8");

// Split on semicolons at end of line, filter empties
const statements = script
  .split(/;\s*(?:\n|$)/)
  .map((s) => s.trim())
  .filter((s) => s && !s.startsWith("--"));

console.log(`Executing ${statements.length} statements...`);
for (const stmt of statements) {
  try {
    await sql.query(stmt);
    console.log("OK:", stmt.split("\n")[0].slice(0, 80));
  } catch (e: any) {
    if (e.message?.includes("already exists")) {
      console.log("SKIP (exists):", stmt.split("\n")[0].slice(0, 80));
    } else {
      console.error("FAIL:", stmt.split("\n")[0].slice(0, 80));
      console.error(e.message);
      process.exit(1);
    }
  }
}
console.log("Done.");
