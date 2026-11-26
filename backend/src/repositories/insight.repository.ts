// Database queries for pay stats.
import type { Sql } from "../db/client.js";
import type { InsightsQuery } from "../validators/insight.validator.js";

export interface InsightRow {
  countryCode: string;
  countryName: string;
  currency: string;
  rateToUsd: number;
  jobTitle: string;
  department: string;
  count: number;
  min: number;
  max: number;
  average: number;
  median: number;
}

export function getInsights(sql: Sql, f: InsightsQuery) {
  return sql<InsightRow[]>`
    select e.country_code, c.name as country_name, s.currency, r.rate_to_usd,
           e.job_title, min(e.department) as department,
           count(*)::int as count,
           min(s.amount) as min,
           max(s.amount) as max,
           round(avg(s.amount))::bigint as average,
           round(percentile_cont(0.5) within group (order by s.amount))::bigint as median
    from employees e
    join countries c on c.code = e.country_code
    join current_salaries s on s.employee_id = e.id
    join exchange_rates r on r.currency = s.currency
    where e.status = 'active'
      ${f.country ? sql`and e.country_code = ${f.country}` : sql``}
      ${f.jobTitle ? sql`and e.job_title = ${f.jobTitle}` : sql``}
      ${f.department ? sql`and e.department = ${f.department}` : sql``}
    group by e.country_code, c.name, s.currency, r.rate_to_usd, e.job_title
    order by c.name, e.job_title
  `;
}
