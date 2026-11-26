// Tests for the fake employee generator.
import { describe, expect, it } from "vitest";
import { generateEmployees } from "../../src/seeds/employee.generator.js";
import { COUNTRIES, EXCHANGE_RATES } from "../../src/config/constants.js";
import { validateSalaryChange } from "../../src/services/rules/salary.rules.js";
import { median } from "../../src/utils/stats.js";

const TODAY = "2026-11-23";
const people = generateEmployees({ count: 10_000, seed: 42, today: TODAY });
const currencyOf = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.currency]));

describe("generateEmployees", () => {
  it("creates the requested number of employees with unique emails and codes", () => {
    expect(people).toHaveLength(10_000);
    expect(new Set(people.map((p) => p.email)).size).toBe(10_000);
    expect(new Set(people.map((p) => p.employeeCode)).size).toBe(10_000);
  });

  it("is repeatable for the same seed", () => {
    const again = generateEmployees({ count: 50, seed: 42, today: TODAY });
    const strip = (list: typeof people) => list.map(({ id, salaries, ...rest }) => ({ ...rest, salaries: salaries.map(({ id: _id, ...s }) => s) }));
    expect(strip(again)).toEqual(strip(people.slice(0, 50)));
  });

  it("gives every employee a salary history that follows the salary rules", () => {
    for (const p of people) {
      expect(p.salaries.length).toBeGreaterThan(0);
      expect(p.salaries[0].effectiveFrom).toBe(p.hireDate);
      let latest: string | null = null;
      for (const s of p.salaries) {
        const errors = validateSalaryChange(s, { hireDate: p.hireDate, countryCurrency: currencyOf[p.countryCode], latestEffectiveFrom: latest }, TODAY);
        expect(errors, `${p.employeeCode} ${JSON.stringify(s)}`).toEqual([]);
        latest = s.effectiveFrom;
      }
    }
  });

  it("only ever raises pay over time", () => {
    for (const p of people) {
      for (let i = 1; i < p.salaries.length; i++) {
        expect(p.salaries[i].amount).toBeGreaterThan(p.salaries[i - 1].amount);
      }
    }
  });

  it("uses every country and marks a small share of people as left", () => {
    expect(new Set(people.map((p) => p.countryCode)).size).toBe(COUNTRIES.length);
    const left = people.filter((p) => p.status === "left").length;
    expect(left).toBeGreaterThan(100);
    expect(left).toBeLessThan(1000);
  });

  it("pays by country and role, so insights show real patterns", () => {
    const usdMedian = (country: string, title: string) => {
      const pay = people
        .filter((p) => p.countryCode === country && p.jobTitle === title)
        .map((p) => p.salaries.at(-1)!.amount * EXCHANGE_RATES[currencyOf[country]]);
      return median(pay)!;
    };
    expect(usdMedian("US", "Software Engineer")).toBeGreaterThan(usdMedian("IN", "Software Engineer") * 2);
    expect(usdMedian("US", "Senior Software Engineer")).toBeGreaterThan(usdMedian("US", "Software Engineer"));
    expect(usdMedian("US", "Software Engineer")).toBeGreaterThan(usdMedian("US", "Support Specialist"));
  });
});
