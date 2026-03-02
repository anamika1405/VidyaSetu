require("dotenv").config();
const fs = require("fs");
const path = require("path");
const db = require("../src/config/db");

async function runMigrations() {
  const migrationsDir = path.join(__dirname, "..", "sql", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (file.includes("seed")) {
      continue;
    }
    const fullPath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(fullPath, "utf8");
    console.log(`Applying migration: ${file}`);
    await db.query(sql);
  }
}

runMigrations()
  .then(async () => {
    console.log("Migrations applied successfully.");
    await db.pool.end();
  })
  .catch(async (err) => {
    console.error("Migration failed:", err.message);
    await db.pool.end();
    process.exit(1);
  });
