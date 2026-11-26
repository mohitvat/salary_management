// Fills the database with demo data (npm run db:seed).
import "dotenv/config";
import { createSql } from "../db/client.js";
import { upsertReferenceData } from "../repositories/reference.repository.js";
import { todayIn } from "../config/env.js";
import { generateEmployees } from "../seeds/employee.generator.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const reset = process.argv.includes("--reset");
const count = Number(process.env.SEED_COUNT ?? 10_000);

const sql = createSql(url);
const started = Date.now();

await sql.begin(async (tx) => {
  await upsertReferenceData(tx);

  const [{ existing }] = await tx<{ existing: number }[]>`select count(*)::int as existing from employees`;
  if (existing > 0 && !reset) {
    throw new Error(`There are already ${existing} employees. Run with --reset to replace them.`);
  }
  if (reset) {
    await tx`truncate salaries, employees`;
  }

  const people = generateEmployees({ count, seed: 20261123, today: todayIn(process.env.APP_TIMEZONE ?? "UTC") });
  const employees = people.map((p) => ({
    id: p.id,
    employee_code: p.employeeCode,
    full_name: p.fullName,
    email: p.email,
    job_title: p.jobTitle,
    department: p.department,
    country_code: p.countryCode,
    hire_date: p.hireDate,
    status: p.status,
  }));
  const salaries = people.flatMap((p) =>
    p.salaries.map((s) => ({
      id: s.id,
      employee_id: p.id,
      amount: s.amount,
      currency: s.currency,
      effective_from: s.effectiveFrom,
      reason: s.reason,
    })),
  );

  const CHUNK = 1000;
  for (let i = 0; i < employees.length; i += CHUNK) {
    await tx`insert into employees ${tx(employees.slice(i, i + CHUNK))}`;
  }
  for (let i = 0; i < salaries.length; i += CHUNK) {
    await tx`insert into salaries ${tx(salaries.slice(i, i + CHUNK))}`;
  }
  await tx`select setval('employee_code_seq', ${employees.length})`;
  console.log(`Inserted ${employees.length} employees and ${salaries.length} salary entries.`);
});

await sql`analyze employees`;
await sql`analyze salaries`;
console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
await sql.end();
