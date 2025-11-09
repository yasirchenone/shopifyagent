import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function runMigrations() {
  const migrationsDir = path.join(__dirname, "../prisma/migrations");
  const migrations = fs.readdirSync(migrationsDir).sort();

  console.log("🔵 Running migrations on Turso database...\n");

  for (const migration of migrations) {
    const migrationPath = path.join(migrationsDir, migration, "migration.sql");
    if (!fs.existsSync(migrationPath)) continue;

    console.log(`📝 Applying: ${migration}`);
    const sql = fs.readFileSync(migrationPath, "utf-8");

    // Split by semicolon and filter empty statements
    const statements = sql
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      for (const statement of statements) {
        await client.execute(statement);
      }
      console.log(`✅ Success: ${migration}\n`);
    } catch (error) {
      console.error(`❌ Failed: ${migration}`);
      console.error(error.message);
      console.log("");
    }
  }

  console.log("✅ All migrations completed!");
  process.exit(0);
}

runMigrations().catch((error) => {
  console.error("❌ Migration failed:", error);
  process.exit(1);
});
