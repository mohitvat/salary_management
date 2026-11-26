// Tests for money helpers.
import { describe, expect, it } from "vitest";
import { majorToMinor, minorToMajor, toUsdMinor } from "../../src/utils/money.js";

describe("toUsdMinor", () => {
  it("converts minor units of a currency to US cents using the fixed rate", () => {
    expect(toUsdMinor(100_000_000, 0.012)).toBe(1_200_000);
  });

  it("returns the same amount for USD", () => {
    expect(toUsdMinor(12_345_67, 1)).toBe(12_345_67);
  });

  it("rounds to the nearest cent", () => {
    expect(toUsdMinor(333, 0.5)).toBe(167);
  });

  it("rejects a missing or non-positive rate", () => {
    expect(() => toUsdMinor(100, 0)).toThrow();
    expect(() => toUsdMinor(100, -1)).toThrow();
    expect(() => toUsdMinor(100, Number.NaN)).toThrow();
  });
});

describe("majorToMinor / minorToMajor", () => {
  it("turns a typed amount into whole minor units without float errors", () => {
    expect(majorToMinor(1_200_000)).toBe(120_000_000);
    expect(majorToMinor(19.99)).toBe(1999);
    expect(majorToMinor(0.1 + 0.2)).toBe(30);
  });

  it("turns minor units back into a display amount", () => {
    expect(minorToMajor(1999)).toBe(19.99);
  });
});
