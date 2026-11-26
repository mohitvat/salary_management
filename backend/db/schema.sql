-- Database tables, indexes and security rules.
create extension if not exists pg_trgm;

create table if not exists exchange_rates (
  currency    char(3) primary key,
  rate_to_usd numeric(18, 8) not null check (rate_to_usd > 0)
);

create table if not exists countries (
  code     char(2) primary key,
  name     text not null unique,
  currency char(3) not null references exchange_rates (currency)
);

create sequence if not exists employee_code_seq;

create table if not exists employees (
  id            uuid primary key default gen_random_uuid(),
  employee_code text not null unique default ('EMP-' || lpad(nextval('employee_code_seq')::text, 5, '0')),
  full_name     text not null check (length(trim(full_name)) > 0),
  email         text not null,
  job_title     text not null,
  department    text not null,
  country_code  char(2) not null references countries (code),
  hire_date     date not null,
  status        text not null default 'active' check (status in ('active', 'left')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create unique index if not exists employees_email_key on employees (lower(email));
create index if not exists employees_country_idx on employees (country_code);
create index if not exists employees_job_title_idx on employees (job_title);
create index if not exists employees_department_idx on employees (department);
create index if not exists employees_role_idx on employees (country_code, job_title) where status = 'active';
create index if not exists employees_name_trgm_idx on employees using gin (full_name gin_trgm_ops);

create table if not exists salaries (
  id             uuid primary key default gen_random_uuid(),
  employee_id    uuid not null references employees (id),
  amount         bigint not null check (amount > 0),
  currency       char(3) not null references exchange_rates (currency),
  effective_from date not null,
  reason         text not null,
  created_at     timestamptz not null default now(),
  unique (employee_id, effective_from)
);

create index if not exists salaries_employee_idx on salaries (employee_id, effective_from desc);

create or replace function salaries_are_append_only() returns trigger language plpgsql as $$
begin
  raise exception 'Salary history cannot be changed or deleted. Add a new salary entry instead.';
end;
$$;

drop trigger if exists salaries_append_only on salaries;
create trigger salaries_append_only before update or delete on salaries
  for each row execute function salaries_are_append_only();

create or replace view current_salaries with (security_invoker = true) as
  select distinct on (employee_id) employee_id, amount, currency, effective_from
  from salaries
  order by employee_id, effective_from desc;

alter table exchange_rates enable row level security;
alter table countries enable row level security;
alter table employees enable row level security;
alter table salaries enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on exchange_rates, countries, employees, salaries, current_salaries from anon, authenticated;
  end if;
end;
$$;
