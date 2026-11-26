// Tests for money formatting.
import { describe, expect, it } from "vitest";
import { formatMoney, formatPct, toMinor } from "../../src/utils/money";

describe("formatMoney", () => {
  it("shows whole units with the currency symbol", () => {
    expect(formatMoney(12_345_600, "USD")).toBe("$123,456");
  });

  it("groups rupees the Indian way (lakhs and crores)", () => {
    expect(formatMoney(250_000_000, "INR")).toBe("₹25,00,000");
  });

  it("can show a short form for charts", () => {
    expect(formatMoney(12_345_600, "USD", { compact: true })).toBe("$123K");
  });

  it("shows a dash when there is no amount", () => {
    expect(formatMoney(null, "USD")).toBe("—");
  });
});

describe("toMinor", () => {
  it("turns a typed amount into whole cents without float errors", () => {
    expect(toMinor(1_200_000)).toBe(120_000_000);
    expect(toMinor(19.99)).toBe(1999);
  });
});

describe("formatPct", () => {
  it("adds a sign and one decimal", () => {
    expect(formatPct(12.345)).toBe("+12.3%");
    expect(formatPct(-4)).toBe("-4.0%");
    expect(formatPct(0)).toBe("0.0%");
  });
});
