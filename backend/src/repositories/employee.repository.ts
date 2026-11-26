// Database queries for employees.
import type { Db, Sql } from "../db/client.js";
import type { CreateEmployeeBody, ListEmployeesQuery } from "../validators/employee.validator.js";

const SORTS: Record<string, string> = {
  name: "e.full_name asc, e.id",
  "-name": "e.full_name desc, e.id",
  hireDate: "e.hire_date asc, e.id",
  "-hireDate": "e.hire_date desc, e.id",
  salary: "s.amount * r.rate_to_usd asc nulls last, e.id",
  "-salary": "s.amount * r.rate_to_usd desc nulls last, e.id",
};

const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export interface EmployeeRow {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  countryCode: string;
  countryName: string;
  hireDate: string;
  status: "active" | "left";
  salaryAmount: number | null;
  salaryCurrency: string | null;
  salaryEffectiveFrom: string | null;
  rateToUsd: number | null;
}

type EmployeeFilters = Pick<ListEmployeesQuery, "q" | "country" | "jobTitle" | "department" | "status">;

function employeeFilters(sql: Sql, f: EmployeeFilters) {
  const like = f.q ? likePattern(f.q) : "";
  return sql`
    ${f.q ? sql`and (e.full_name ilike ${like} or e.email ilike ${like} or e.employee_code ilike ${like})` : sql``}
    ${f.country ? sql`and e.country_code = ${f.country}` : sql``}
    ${f.jobTitle ? sql`and e.job_title = ${f.jobTitle}` : sql``}
    ${f.department ? sql`and e.department = ${f.department}` : sql``}
    ${f.status !== "all" ? sql`and e.status = ${f.status}` : sql``}
  `;
}

export async function listEmployees(sql: Sql, f: ListEmployeesQuery) {
  const rows = await sql<(EmployeeRow & { total: number })[]>`
    select e.id, e.employee_code, e.full_name, e.email, e.job_title, e.department,
           e.country_code, c.name as country_name, e.hire_date, e.status,
           s.amount as salary_amount, s.currency as salary_currency,
           s.effective_from as salary_effective_from, r.rate_to_usd,
           count(*) over () as total
    from employees e
    join countries c on c.code = e.country_code
    left join current_salaries s on s.employee_id = e.id
    left join exchange_rates r on r.currency = s.currency
    where true ${employeeFilters(sql, f)}
    order by ${sql.unsafe(SORTS[f.sort])}
    limit ${f.pageSize} offset ${(f.page - 1) * f.pageSize}
  `;
  if (rows.length > 0) return { rows: rows.map(({ total: _t, ...r }) => r), total: rows[0].total };
  if (f.page === 1) return { rows: [], total: 0 };

  const [{ count }] = await sql<{ count: number }[]>`
    select count(*) from employees e where true ${employeeFilters(sql, f)}
  `;
  return { rows: [], total: count };
}

export async function getEmployee(sql: Db, id: string) {
  const [row] = await sql<(EmployeeRow & { countryCurrency: string; countryRateToUsd: number })[]>`
    select e.id, e.employee_code, e.full_name, e.email, e.job_title, e.department,
           e.country_code, c.name as country_name, c.currency as country_currency,
           cr.rate_to_usd as country_rate_to_usd, e.hire_date, e.status,
           s.amount as salary_amount, s.currency as salary_currency,
           s.effective_from as salary_effective_from, r.rate_to_usd
    from employees e
    join countries c on c.code = e.country_code
    join exchange_rates cr on cr.currency = c.currency
    left join current_salaries s on s.employee_id = e.id
    left join exchange_rates r on r.currency = s.currency
    where e.id = ${id}
  `;
  return row ?? null;
}

export async function lockEmployee(sql: Db, id: string) {
  const rows = await sql`select 1 from employees where id = ${id} for update`;
  return rows.length > 0;
}

export async function insertEmployee(sql: Db, body: CreateEmployeeBody) {
  const [row] = await sql<{ id: string }[]>`
    insert into employees (full_name, email, job_title, department, country_code, hire_date)
    values (${body.fullName}, ${body.email}, ${body.jobTitle}, ${body.department}, ${body.countryCode}, ${body.hireDate})
    returning id
  `;
  return row.id;
}

const UPDATABLE: Record<string, string> = {
  fullName: "full_name",
  email: "email",
  jobTitle: "job_title",
  department: "department",
  countryCode: "country_code",
  hireDate: "hire_date",
  status: "status",
};

export async function updateEmployee(sql: Db, id: string, changes: Record<string, unknown>) {
  const values: Record<string, unknown> = {};
  for (const [key, column] of Object.entries(UPDATABLE)) {
    if (changes[key] !== undefined) values[column] = changes[key];
  }
  if (Object.keys(values).length === 0) return;
  values.updated_at = new Date();
  await sql`update employees set ${sql(values, Object.keys(values))} where id = ${id}`;
}

export function getPeers(sql: Sql, emp: { id: string; countryCode: string; jobTitle: string; currency: string }) {
  return sql<{ id: string; employeeCode: string; fullName: string; amount: number; hireDate: string }[]>`
    select e.id, e.employee_code, e.full_name, s.amount, e.hire_date
    from employees e
    join current_salaries s on s.employee_id = e.id
    where e.country_code = ${emp.countryCode}
      and e.job_title = ${emp.jobTitle}
      and s.currency = ${emp.currency}
      and (e.status = 'active' or e.id = ${emp.id})
    order by s.amount desc
  `;
}
