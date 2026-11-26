// Tests for date helpers.
import { describe, expect, it } from "vitest";
import { formatDate, tenure } from "../../src/utils/dates";

describe("formatDate", () => {
  it("shows a short readable date", () => {
    expect(formatDate("2025-04-01")).toBe("1 Apr 2025");
  });
});

describe("tenure", () => {
  const today = new Date(2026, 10, 23);

  it("shows months for less than a year", () => {
    expect(tenure("2026-08-10", today)).toBe("3 mo");
  });

  it("shows one year without a plural", () => {
    expect(tenure("2025-11-01", today)).toBe("1 yr");
  });

  it("shows whole years", () => {
    expect(tenure("2018-02-22", today)).toBe("8 yrs");
  });
});
