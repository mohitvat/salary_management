# ACME Salary Management

A web app for the HR manager to find employees, give raises and see what each role is paid in each country. It replaces Excel sheets for 10,000 employees.

## How it works

```
Browser (React, on Vercel)
   │
Node API (Express, on Render)   ← checks the login on every request
   │
Database (Postgres, on Supabase)
```

- Login uses Supabase.
- The browser never talks to the database directly. Everything goes through the API.

## Features

- **Employee list**: search, filter by country, job title and department, 25 per page.
- **Add and edit** employees. People who leave are marked as left, never deleted.
- **Raises**: each raise adds a new salary row. Old salaries are never changed.
- **Peer comparison**: on each employee's page, see how their pay compares with others in the same job and country.
- **Pay insights**: number of people, lowest, highest, average and median pay for each country and job title.
- **Demo data**: a script that creates 10,000 fake employees.

## Folders

```
backend/
  db/schema.sql      database tables
  src/               routes → controllers → services → repositories (SQL)
  tests/             unit and API tests
frontend/
  src/               pages, components, hooks, services (API calls), constants/text (all UI text)
  tests/             unit, API and screen tests
```

## Run it on your computer

You need Node 20+ and PostgreSQL 15+.

```bash
createdb salary_management

cd backend
cp .env.example .env        # set DATABASE_URL, and AUTH_DEV_BYPASS=true to skip login
npm install
npm run db:schema           # create tables
npm run db:seed             # add 10,000 demo employees
npm run dev                 # API on http://localhost:4000

cd ../frontend
cp .env.example .env.local  # set VITE_API_URL=http://localhost:4000 and VITE_AUTH_DEV_BYPASS=true
npm install
npm run dev                 # app on http://localhost:5173
```

`AUTH_DEV_BYPASS` skips login for local work only. It is ignored in production.

## Tests

```bash
cd backend && npm test        # 56 unit tests, no database needed
cd backend && npm run test:api # + 35 API tests (needs: createdb salary_management_test)
cd frontend && npm test       # 50 tests, no backend needed
```

The API tests wipe the test database. Never point `TEST_DATABASE_URL` at real data.

## Deploy

**1. Supabase** (database and login)
1. Create a project.
2. Run `npm run db:schema` and `npm run db:seed` with `DATABASE_URL` set to the **Session pooler** connection string.
3. In Authentication, **turn off sign-ups**, then add the HR manager as a user.

**2. Render** (API): create a Blueprint from this repo. Set `DATABASE_URL`, `SUPABASE_URL` and `CORS_ORIGINS` (the Vercel URL).

**3. Vercel** (app): import the repo with root folder `frontend`. Set `VITE_API_URL`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

Render's free plan sleeps when not used. The first visit can take up to a minute, and the app shows a "Waking up the server" message.

## Key decisions

- Money is saved in cents/paise as whole numbers, never decimals.
- Each salary is in the country's own currency. Fixed exchange rates convert to USD for comparing countries.
- The current salary is the newest one. A new salary must start after it, not before the hire date and not in the future.
- Median is shown next to average, because a few high salaries can make the average misleading.
- "In line with peers" means within 10% of the median.
