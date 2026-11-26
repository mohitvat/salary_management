// Database queries for countries and dropdown options.
import type { Db, Sql } from "../db/client.js";
import { COUNTRIES, EXCHANGE_RATES } from "../config/constants.js";

export async function getCountry(sql: Db, code: string) {
  const [row] = await sql<{ code: string; name: string; currency: string; rateToUsd: number }[]>`
    select c.code, c.name, c.currency, r.rate_to_usd
    from countries c join exchange_rates r on r.currency = c.currency
    where c.code = ${code}
  `;
  return row ?? null;
}

export async function getLookups(sql: Sql) {
  const [countries, roles] = await Promise.all([
    sql<{ code: string; name: string; currency: string; rateToUsd: number }[]>`
      select c.code, c.name, c.currency, r.rate_to_usd
      from countries c join exchange_rates r on r.currency = c.currency order by c.name`,
    sql<{ jobTitle: string; department: string }[]>`
      select distinct job_title, department from employees order by job_title`,
  ]);
  return {
    countries,
    jobTitles: [...new Set(roles.map((r) => r.jobTitle))],
    departments: [...new Set(roles.map((r) => r.department))].sort(),
    roles,
  };
}

export async function upsertReferenceData(sql: Db) {
  for (const [currency, rate] of Object.entries(EXCHANGE_RATES)) {
    await sql`insert into exchange_rates (currency, rate_to_usd) values (${currency}, ${rate})
              on conflict (currency) do update set rate_to_usd = excluded.rate_to_usd`;
  }
  for (const c of COUNTRIES) {
    await sql`insert into countries (code, name, currency) values (${c.code}, ${c.name}, ${c.currency})
              on conflict (code) do update set name = excluded.name, currency = excluded.currency`;
  }
}
