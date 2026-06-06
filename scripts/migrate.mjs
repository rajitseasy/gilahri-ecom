import { createConnection } from "mysql2/promise";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import dotenv from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const sql = readFileSync(join(__dirname, "../drizzle/0001_special_praxagora.sql"), "utf-8");

// Split on Drizzle's statement separator
const statements = sql
  .split("--> statement-breakpoint")
  .map(s => s.trim())
  .filter(Boolean);

async function run() {
  const conn = await createConnection(process.env.DATABASE_URL);
  console.log(`Applying ${statements.length} statements...`);
  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    try {
      await conn.execute(stmt);
      console.log(`  [${i + 1}/${statements.length}] OK`);
    } catch (err) {
      if (err.code === "ER_TABLE_EXISTS_ERROR" || err.message?.includes("Duplicate column")) {
        console.log(`  [${i + 1}/${statements.length}] SKIP (already exists)`);
      } else {
        console.error(`  [${i + 1}/${statements.length}] FAIL: ${err.message}`);
        console.error("  Statement:", stmt.slice(0, 120));
      }
    }
  }
  await conn.end();
  console.log("Migration complete.");
}

run().catch(console.error);
