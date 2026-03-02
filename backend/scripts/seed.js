require("dotenv").config();
const fs = require("fs");
const path = require("path");
const db = require("../src/config/db");

async function runSeeds() {
  const migrationsDir = path.join(__dirname, "..", "sql", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql") && name.includes("seed"))
    .sort();

  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(fullPath, "utf8");
    console.log(`Applying seed: ${file}`);
    await db.query(sql);
  }
}

runSeeds()
  .then(async () => {
    console.log("Seed data applied successfully.");
    await db.pool.end();
  })
  .catch(async (err) => {
    console.error("Seed failed:", err.message);
    await db.pool.end();
    process.exit(1);
  });
