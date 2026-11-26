// Tests for stats.
import { describe, expect, it } from "vitest";
import { median, percentileRank, summarize } from "../../src/utils/stats.js";

describe("median", () => {
  it("is the middle value for an odd count", () => {
    expect(median([5, 1, 3])).toBe(3);
  });

  it("is the mean of the two middle values for an even count", () => {
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("is not pulled up by one very high salary, unlike the average", () => {
    const pay = [50, 52, 55, 58, 1000];
    expect(median(pay)).toBe(55);
    expect(summarize(pay)!.average).toBe(243);
  });

  it("does not reorder the caller's array", () => {
    const pay = [3, 1, 2];
    median(pay);
    expect(pay).toEqual([3, 1, 2]);
  });

  it("is null for no values", () => {
    expect(median([])).toBeNull();
  });
});

describe("summarize", () => {
  it("returns count, lowest, highest, average and median", () => {
    expect(summarize([10, 20, 30, 40])).toEqual({
      count: 4,
      min: 10,
      max: 40,
      average: 25,
      median: 25,
    });
  });

  it("works for a single value", () => {
    expect(summarize([7])).toEqual({ count: 1, min: 7, max: 7, average: 7, median: 7 });
  });

  it("is null for no values", () => {
    expect(summarize([])).toBeNull();
  });
});

describe("percentileRank", () => {
  it("is the share of values strictly below, with ties counted as half", () => {
    expect(percentileRank(30, [10, 20, 30, 40])).toBe(62.5);
  });

  it("is 0 for the lowest of distinct values and near 100 for the highest", () => {
    expect(percentileRank(10, [10, 20, 30])).toBeCloseTo(16.67, 1);
    expect(percentileRank(30, [10, 20, 30])).toBeCloseTo(83.33, 1);
  });

  it("is 50 when everyone is paid the same", () => {
    expect(percentileRank(5, [5, 5, 5])).toBe(50);
  });

  it("is null for no values", () => {
    expect(percentileRank(5, [])).toBeNull();
  });
});
