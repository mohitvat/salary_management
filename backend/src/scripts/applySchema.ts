// Creates the database tables (npm run db:schema).
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { createSql } from "../db/client.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");

const sql = createSql(url, { quiet: true });
const schemaPath = fileURLToPath(new URL("../../db/schema.sql", import.meta.url));
await sql.file(schemaPath);
console.log("Schema applied.");
await sql.end();
