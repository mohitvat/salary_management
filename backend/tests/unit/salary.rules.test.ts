// Tests for salary rules.
import { describe, expect, it } from "vitest";
import { validateEmployeeUpdate, validateNewEmployee, validateSalaryChange } from "../../src/services/rules/salary.rules.js";

const TODAY = "2026-11-23";

const base = {
  employee: { hireDate: "2022-04-01", countryCurrency: "INR", latestEffectiveFrom: "2024-04-01" },
  today: TODAY,
};

function fields(errors: { field: string }[]) {
  return errors.map((e) => e.field);
}

describe("validateSalaryChange", () => {
  it("accepts a valid raise", () => {
    expect(
      validateSalaryChange({ amount: 150_000_000, currency: "INR", effectiveFrom: "2025-04-01" }, base.employee, TODAY),
    ).toEqual([]);
  });

  it("rejects zero or negative pay", () => {
    expect(fields(validateSalaryChange({ amount: 0, currency: "INR", effectiveFrom: "2025-04-01" }, base.employee, TODAY))).toEqual(["amount"]);
    expect(fields(validateSalaryChange({ amount: -100, currency: "INR", effectiveFrom: "2025-04-01" }, base.employee, TODAY))).toEqual(["amount"]);
  });

  it("rejects amounts that are not whole minor units", () => {
    expect(fields(validateSalaryChange({ amount: 100.5, currency: "INR", effectiveFrom: "2025-04-01" }, base.employee, TODAY))).toEqual(["amount"]);
  });

  it("rejects a date before the hire date", () => {
    const errors = validateSalaryChange(
      { amount: 100, currency: "INR", effectiveFrom: "2022-03-31" },
      { ...base.employee, latestEffectiveFrom: null },
      TODAY,
    );
    expect(fields(errors)).toEqual(["effectiveFrom"]);
    expect(errors[0].message).toMatch(/hire date/i);
  });

  it("accepts a starting salary on the hire date itself", () => {
    expect(
      validateSalaryChange({ amount: 100, currency: "INR", effectiveFrom: "2022-04-01" }, { ...base.employee, latestEffectiveFrom: null }, TODAY),
    ).toEqual([]);
  });

  it("rejects a currency that does not match the employee's country", () => {
    const errors = validateSalaryChange({ amount: 100, currency: "USD", effectiveFrom: "2025-04-01" }, base.employee, TODAY);
    expect(fields(errors)).toEqual(["currency"]);
    expect(errors[0].message).toContain("INR");
  });

  it("rejects a date on or before the latest salary entry, so history stays in order", () => {
    expect(fields(validateSalaryChange({ amount: 100, currency: "INR", effectiveFrom: "2024-04-01" }, base.employee, TODAY))).toEqual(["effectiveFrom"]);
    expect(fields(validateSalaryChange({ amount: 100, currency: "INR", effectiveFrom: "2023-01-01" }, base.employee, TODAY))).toEqual(["effectiveFrom"]);
  });

  it("rejects a date in the future", () => {
    expect(fields(validateSalaryChange({ amount: 100, currency: "INR", effectiveFrom: "2026-11-24" }, base.employee, TODAY))).toEqual(["effectiveFrom"]);
  });

  it("rejects a salary change for someone who has left", () => {
    const errors = validateSalaryChange(
      { amount: 150_000_000, currency: "INR", effectiveFrom: "2025-04-01" },
      { ...base.employee, status: "left" },
      TODAY,
    );
    expect(fields(errors)).toEqual(["status"]);
  });

  it("reports every problem at once", () => {
    const errors = validateSalaryChange({ amount: -1, currency: "USD", effectiveFrom: "2020-01-01" }, base.employee, TODAY);
    expect(fields(errors).sort()).toEqual(["amount", "currency", "effectiveFrom"]);
  });
});

describe("validateNewEmployee", () => {
  const ok = { hireDate: "2025-01-15", countryCurrency: "GBP", salary: { amount: 6_000_000, currency: "GBP" } };

  it("accepts a valid new employee", () => {
    expect(validateNewEmployee(ok, TODAY)).toEqual([]);
  });

  it("rejects a hire date in the future", () => {
    expect(fields(validateNewEmployee({ ...ok, hireDate: "2027-01-01" }, TODAY))).toContain("hireDate");
  });

  it("applies the salary rules to the starting salary", () => {
    expect(fields(validateNewEmployee({ ...ok, salary: { amount: 0, currency: "EUR" } }, TODAY)).sort()).toEqual([
      "salary.amount",
      "salary.currency",
    ]);
  });
});

describe("validateEmployeeUpdate", () => {
  const current = { hireDate: "2022-04-01", countryCode: "IN", earliestEffectiveFrom: "2022-04-01", latestEffectiveFrom: "2024-04-01" };

  it("accepts a change of name or title", () => {
    expect(validateEmployeeUpdate({}, current, { newCountryCurrency: null }, TODAY)).toEqual([]);
  });

  it("rejects moving the hire date after the first salary entry", () => {
    expect(fields(validateEmployeeUpdate({ hireDate: "2022-05-01" }, current, { newCountryCurrency: null }, TODAY))).toEqual(["hireDate"]);
  });

  it("rejects a hire date in the future", () => {
    expect(fields(validateEmployeeUpdate({ hireDate: "2027-01-01" }, { ...current, earliestEffectiveFrom: "2028-01-01" }, { newCountryCurrency: null }, TODAY))).toEqual(["hireDate"]);
  });

  it("requires a new salary in the new currency when the country changes", () => {
    expect(fields(validateEmployeeUpdate({ countryCode: "GB" }, current, { newCountryCurrency: "GBP" }, TODAY))).toEqual(["salary"]);
  });

  it("checks that salary against the new country", () => {
    const errors = validateEmployeeUpdate(
      { countryCode: "GB", salary: { amount: 5_000_000, currency: "INR", effectiveFrom: "2025-01-01" } },
      current,
      { newCountryCurrency: "GBP" },
      TODAY,
    );
    expect(fields(errors)).toEqual(["salary.currency"]);
  });

  it("accepts a country move with a matching salary", () => {
    expect(
      validateEmployeeUpdate(
        { countryCode: "GB", salary: { amount: 5_000_000, currency: "GBP", effectiveFrom: "2025-01-01" } },
        current,
        { newCountryCurrency: "GBP" },
        TODAY,
      ),
    ).toEqual([]);
  });
});
