// Database queries for salaries.
import type { Db } from "../db/client.js";
import type { SalaryChangeBody } from "../validators/employee.validator.js";

export interface SalaryRow {
  id: string;
  amount: number;
  currency: string;
  effectiveFrom: string;
  reason: string;
  createdAt: Date;
  rateToUsd: number;
}

export function getSalaryHistory(sql: Db, employeeId: string) {
  return sql<SalaryRow[]>`
    select s.id, s.amount, s.currency, s.effective_from, s.reason, s.created_at, r.rate_to_usd
    from salaries s join exchange_rates r on r.currency = s.currency
    where s.employee_id = ${employeeId}
    order by s.effective_from asc
  `;
}

export async function getSalaryBounds(sql: Db, employeeId: string) {
  const [row] = await sql<{ earliest: string | null; latest: string | null }[]>`
    select min(effective_from) as earliest, max(effective_from) as latest
    from salaries where employee_id = ${employeeId}
  `;
  return row;
}

export async function insertSalary(sql: Db, employeeId: string, s: SalaryChangeBody) {
  const [row] = await sql<{ id: string }[]>`
    insert into salaries (employee_id, amount, currency, effective_from, reason)
    values (${employeeId}, ${s.amount}, ${s.currency}, ${s.effectiveFrom}, ${s.reason})
    returning id
  `;
  return row.id;
}
