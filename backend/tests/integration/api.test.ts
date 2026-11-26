// Tests for all API endpoints with a real database.
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { createSql, type Sql } from "../../src/db/client.js";
import { upsertReferenceData } from "../../src/repositories/reference.repository.js";

const url = process.env.TEST_DATABASE_URL;
const TODAY = "2026-11-23";

const ids = {
  asha: "00000000-0000-4000-8000-00000000000a",
  bilal: "00000000-0000-4000-8000-00000000000b",
  chitra: "00000000-0000-4000-8000-00000000000c",
  dev: "00000000-0000-4000-8000-00000000000d",
  emma: "00000000-0000-4000-8000-00000000000e",
  frank: "00000000-0000-4000-8000-00000000000f",
  grace: "00000000-0000-4000-8000-000000000010",
};
const missing = "00000000-0000-4000-8000-0000000000ff";

const fixture = [
  { id: ids.asha, name: "Asha Rao", title: "Software Engineer", country: "IN", hired: "2020-01-01", status: "active", pay: [["2020-01-01", 100_000_000], ["2023-04-01", 120_000_000]] },
  { id: ids.bilal, name: "Bilal Khan", title: "Software Engineer", country: "IN", hired: "2021-06-01", status: "active", pay: [["2021-06-01", 150_000_000]] },
  { id: ids.chitra, name: "Chitra Iyer", title: "Software Engineer", country: "IN", hired: "2019-03-01", status: "active", pay: [["2019-03-01", 200_000_000]] },
  { id: ids.dev, name: "Dev Patel", title: "Software Engineer", country: "IN", hired: "2018-01-01", status: "left", pay: [["2018-01-01", 90_000_000]] },
  { id: ids.emma, name: "Emma Stone", title: "Software Engineer", country: "US", hired: "2019-01-01", status: "active", pay: [["2019-01-01", 12_000_000]] },
  { id: ids.frank, name: "Frank Ocean", title: "Software Engineer", country: "US", hired: "2020-01-01", status: "active", pay: [["2020-01-01", 15_000_000]] },
  { id: ids.grace, name: "Grace Hopper", title: "Product Manager", country: "GB", hired: "2022-01-01", status: "active", pay: [["2022-01-01", 8_000_000]] },
] as const;
const currencyOf = { IN: "INR", US: "USD", GB: "GBP" } as const;

describe.skipIf(!url)("API with a real database", () => {
  let sql: Sql;
  let app: ReturnType<typeof createApp>;
  const get = (path: string) => request(app).get(path).set("Authorization", "Bearer test");
  const send = (method: "post" | "patch", path: string, body: unknown) =>
    request(app)[method](path).set("Authorization", "Bearer test").send(body as object);

  beforeAll(async () => {
    sql = createSql(url!, { quiet: true });
    await sql.file(fileURLToPath(new URL("../../db/schema.sql", import.meta.url)));
    await upsertReferenceData(sql);
    app = createApp({
      sql,
      verifyToken: async () => ({ userId: "test" }),
      corsOrigins: [],
      today: () => TODAY,
    });
  });

  beforeEach(async () => {
    await sql`truncate salaries, employees`;
    await sql`insert into employees ${sql(
      fixture.map((e, i) => ({
        id: e.id,
        employee_code: `EMP-T${i}`,
        full_name: e.name,
        email: `${e.name.split(" ")[0].toLowerCase()}@acme.com`,
        job_title: e.title,
        department: e.title === "Product Manager" ? "Product" : "Engineering",
        country_code: e.country,
        hire_date: e.hired,
        status: e.status,
      })),
    )}`;
    await sql`insert into salaries ${sql(
      fixture.flatMap((e) =>
        e.pay.map(([date, amount]) => ({
          employee_id: e.id,
          amount,
          currency: currencyOf[e.country],
          effective_from: date,
          reason: "Fixture",
        })),
      ),
    )}`;
  });

  afterAll(async () => {
    await sql?.end();
  });

  describe("GET /employees", () => {
    it("lists current employees only by default", async () => {
      const res = await get("/employees").expect(200);
      expect(res.body.total).toBe(6);
      expect(res.body.items.map((e: { fullName: string }) => e.fullName)).not.toContain("Dev Patel");
    });

    it("can include people who have left", async () => {
      expect((await get("/employees?status=all")).body.total).toBe(7);
      expect((await get("/employees?status=left")).body.total).toBe(1);
    });

    it("filters by country, job title and department", async () => {
      expect((await get("/employees?country=IN")).body.total).toBe(3);
      expect((await get("/employees?jobTitle=Product%20Manager")).body.total).toBe(1);
      expect((await get("/employees?department=Engineering&country=US")).body.total).toBe(2);
    });

    it("searches name, email and code, ignoring case", async () => {
      expect((await get("/employees?q=CHITRA")).body.items[0].id).toBe(ids.chitra);
      expect((await get("/employees?q=grace@")).body.total).toBe(1);
      expect((await get("/employees?q=EMP-T4")).body.items[0].id).toBe(ids.emma);
    });

    it("treats % and _ in a search as plain text", async () => {
      expect((await get("/employees?q=%25")).body.total).toBe(0);
      expect((await get("/employees?q=_")).body.total).toBe(0);
    });

    it("pages results and still reports the total past the last page", async () => {
      const page2 = await get("/employees?pageSize=2&page=2");
      expect(page2.body.items).toHaveLength(2);
      expect(page2.body.total).toBe(6);
      const beyond = await get("/employees?pageSize=2&page=99");
      expect(beyond.body.items).toHaveLength(0);
      expect(beyond.body.total).toBe(6);
    });

    it("sorts by salary in USD across currencies", async () => {
      const res = await get("/employees?sort=-salary");
      expect(res.body.items.map((e: { id: string }) => e.id).slice(0, 3)).toEqual([ids.frank, ids.emma, ids.grace]);
    });

    it("shows the newest salary with its USD value", async () => {
      const res = await get("/employees?q=asha");
      expect(res.body.items[0].currentSalary).toEqual({
        amount: 120_000_000,
        currency: "INR",
        effectiveFrom: "2023-04-01",
        amountUsd: 1_440_000,
      });
    });

    it("rejects an invalid query", async () => {
      await get("/employees?pageSize=1000").expect(400);
    });
  });

  describe("GET /employees/:id", () => {
    it("returns the employee with salary history, newest first", async () => {
      const res = await get(`/employees/${ids.asha}`).expect(200);
      expect(res.body.countryCurrency).toBe("INR");
      expect(res.body.salaries.map((s: { effectiveFrom: string }) => s.effectiveFrom)).toEqual(["2023-04-01", "2020-01-01"]);
      expect(res.body.salaries[0].changePct).toBe(20);
      expect(res.body.salaries[1].changePct).toBeNull();
    });

    it("returns 404 for an unknown or malformed id", async () => {
      await get(`/employees/${missing}`).expect(404);
      await get("/employees/not-a-uuid").expect(404);
    });
  });

  describe("POST /employees", () => {
    const newHire = {
      fullName: "Ada Lovelace",
      email: "Ada@ACME.com",
      jobTitle: "Software Engineer",
      department: "Engineering",
      countryCode: "GB",
      hireDate: "2026-01-05",
      salary: { amount: 7_000_000, currency: "GBP" },
    };

    it("adds the employee with a starting salary on the hire date", async () => {
      const res = await send("post", "/employees", newHire).expect(201);
      expect(res.body.email).toBe("ada@acme.com");
      expect(res.body.employeeCode).toMatch(/^EMP-\d{5}$/);
      expect(res.body.salaries).toEqual([
        expect.objectContaining({ amount: 7_000_000, currency: "GBP", effectiveFrom: "2026-01-05", reason: "Starting salary" }),
      ]);
    });

    it("rejects a duplicate email, ignoring case", async () => {
      await send("post", "/employees", { ...newHire, email: "ASHA@acme.com" }).expect(409);
    });

    it("rejects a salary in the wrong currency", async () => {
      const res = await send("post", "/employees", { ...newHire, salary: { amount: 100, currency: "USD" } }).expect(422);
      expect(res.body.fields.map((f: { field: string }) => f.field)).toEqual(["salary.currency"]);
    });

    it("rejects an unknown country", async () => {
      await send("post", "/employees", { ...newHire, countryCode: "ZZ" }).expect(422);
    });

    it("rejects missing fields with a 400 naming each field", async () => {
      const res = await send("post", "/employees", { fullName: "" }).expect(400);
      expect(res.body.fields.map((f: { field: string }) => f.field)).toContain("email");
    });
  });

  describe("POST /employees/:id/salaries", () => {
    const raise = { amount: 130_000_000, currency: "INR", effectiveFrom: "2025-04-01", reason: "Annual raise" };

    it("adds a new current salary and keeps the old ones", async () => {
      const res = await send("post", `/employees/${ids.asha}/salaries`, raise).expect(201);
      expect(res.body.currentSalary.amount).toBe(130_000_000);
      expect(res.body.salaries).toHaveLength(3);
    });

    it("rejects a raise dated on or before the current salary", async () => {
      await send("post", `/employees/${ids.asha}/salaries`, { ...raise, effectiveFrom: "2023-04-01" }).expect(422);
    });

    it("rejects a raise dated in the future", async () => {
      await send("post", `/employees/${ids.asha}/salaries`, { ...raise, effectiveFrom: "2026-11-24" }).expect(422);
    });

    it("rejects a raise for someone who has left", async () => {
      const res = await send("post", `/employees/${ids.dev}/salaries`, raise).expect(422);
      expect(res.body.fields[0].field).toBe("status");
    });

    it("returns 404 for an unknown employee", async () => {
      await send("post", `/employees/${missing}/salaries`, raise).expect(404);
    });
  });

  describe("PATCH /employees/:id", () => {
    it("updates details", async () => {
      const res = await send("patch", `/employees/${ids.asha}`, { jobTitle: "Senior Software Engineer" }).expect(200);
      expect(res.body.jobTitle).toBe("Senior Software Engineer");
    });

    it("marks someone as left and back", async () => {
      expect((await send("patch", `/employees/${ids.asha}`, { status: "left" }).expect(200)).body.status).toBe("left");
      expect((await send("patch", `/employees/${ids.asha}`, { status: "active" }).expect(200)).body.status).toBe("active");
    });

    it("needs a new salary to move country, and saves both together", async () => {
      await send("patch", `/employees/${ids.asha}`, { countryCode: "US" }).expect(422);
      const res = await send("patch", `/employees/${ids.asha}`, {
        countryCode: "US",
        salary: { amount: 9_000_000, currency: "USD", effectiveFrom: "2026-10-01", reason: "Relocation" },
      }).expect(200);
      expect(res.body.countryCode).toBe("US");
      expect(res.body.currentSalary).toMatchObject({ amount: 9_000_000, currency: "USD" });
      expect(res.body.salaries).toHaveLength(3);
    });

    it("rejects a hire date after the first salary", async () => {
      await send("patch", `/employees/${ids.asha}`, { hireDate: "2021-01-01" }).expect(422);
    });

    it("rejects an empty update", async () => {
      await send("patch", `/employees/${ids.asha}`, {}).expect(400);
    });
  });

  describe("GET /employees/:id/peers", () => {
    it("compares with current employees in the same role and country", async () => {
      const res = await get(`/employees/${ids.bilal}/peers`).expect(200);
      expect(res.body.stats).toEqual({ count: 3, min: 120_000_000, max: 200_000_000, average: 156_666_666.66666666, median: 150_000_000 });
      expect(res.body.position).toBe("in_line");
      expect(res.body.statsUsd.median).toBe(1_800_000);
      expect(res.body.peers.filter((p: { isSelf: boolean }) => p.isSelf)).toHaveLength(1);
    });

    it("includes the person themselves even after they have left", async () => {
      const res = await get(`/employees/${ids.dev}/peers`).expect(200);
      expect(res.body.stats.count).toBe(4);
      expect(res.body.position).toBe("below");
    });

    it("says when there is nobody to compare with", async () => {
      expect((await get(`/employees/${ids.grace}/peers`)).body.position).toBe("no_peers");
    });
  });

  describe("GET /insights", () => {
    it("returns stats per country and job title for current employees", async () => {
      const res = await get("/insights?country=IN&jobTitle=Software%20Engineer").expect(200);
      expect(res.body.groups).toEqual([
        expect.objectContaining({
          countryCode: "IN",
          currency: "INR",
          count: 3,
          min: 120_000_000,
          max: 200_000_000,
          average: 156_666_667,
          median: 150_000_000,
          usd: { min: 1_440_000, max: 2_400_000, average: 1_880_000, median: 1_800_000 },
        }),
      ]);
    });

    it("returns one group per country and job title", async () => {
      expect((await get("/insights")).body.groups).toHaveLength(3);
    });
  });

  describe("GET /lookups", () => {
    it("returns countries, job titles and departments", async () => {
      const res = await get("/lookups").expect(200);
      expect(res.body.countries).toHaveLength(8);
      expect(res.body.jobTitles).toEqual(["Product Manager", "Software Engineer"]);
      expect(res.body.departments).toEqual(["Engineering", "Product"]);
    });
  });

  describe("salary history in the database", () => {
    it("cannot be changed or deleted", async () => {
      await expect(sql`update salaries set amount = 1`).rejects.toThrow(/cannot be changed/);
      await expect(sql`delete from salaries`).rejects.toThrow(/cannot be changed/);
    });
  });

  describe("bad requests", () => {
    it("answers malformed JSON with 400", async () => {
      const res = await request(app)
        .post("/employees")
        .set("Authorization", "Bearer test")
        .set("Content-Type", "application/json")
        .send("{not json")
        .expect(400);
      expect(res.body.error).toMatch(/JSON/);
    });

    it("answers an oversized body with 413", async () => {
      await send("post", "/employees", { fullName: "x".repeat(200_000) }).expect(413);
    });
  });
});
