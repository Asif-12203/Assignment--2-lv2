import { readFile } from "node:fs/promises";
import { pool } from "../src/config/db";

async function main(): Promise<void> {
  const sql = await readFile("sql/schema.sql", "utf8");
  await pool.query(sql);
  console.log("Database schema ready");
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
