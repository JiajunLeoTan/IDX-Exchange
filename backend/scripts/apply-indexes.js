require("dotenv").config();

const fs = require("fs");
const path = require("path");
const pool = require("../src/db/pool");

async function applyIndexes() {
  const migrationPath = path.join(
    __dirname,
    "../src/db/migrations/001_add_indexes.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf8");

  const statements = sql
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0 && !statement.startsWith("--"));

  for (const statement of statements) {
    try {
      await pool.query(statement);
      console.log(`Applied: ${statement.split("\n")[0]}`);
    } catch (error) {
      if (error.code === "ER_DUP_KEYNAME") {
        console.log(`Skipped (already exists): ${statement.split("\n")[0]}`);
      } else {
        throw error;
      }
    }
  }

  console.log("Index migration complete.");
  await pool.end();
}

applyIndexes().catch((error) => {
  console.error("Failed to apply indexes:", error.message);
  process.exit(1);
});
