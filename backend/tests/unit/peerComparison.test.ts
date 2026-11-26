// Tests for peer comparison.
import { describe, expect, it } from "vitest";
import { comparePay } from "../../src/services/rules/peerComparison.js";

describe("comparePay", () => {
  const peers = [80, 90, 100, 110, 120];

  it("places someone paid the median as in line with peers", () => {
    const result = comparePay(100, peers);
    expect(result.position).toBe("in_line");
    expect(result.differenceFromMedianPct).toBe(0);
    expect(result.stats).toEqual({ count: 5, min: 80, max: 120, average: 100, median: 100 });
    expect(result.percentile).toBe(50);
  });

  it("flags someone more than 10% under the median as below peers", () => {
    const result = comparePay(85, [...peers, 85]);
    expect(result.position).toBe("below");
    expect(result.differenceFromMedianPct).toBeCloseTo(-10.53, 1);
  });

  it("flags someone more than 10% over the median as above peers", () => {
    expect(comparePay(120, peers).position).toBe("above");
  });

  it("treats exactly 10% from the median as in line", () => {
    expect(comparePay(110, peers).position).toBe("in_line");
    expect(comparePay(90, peers).position).toBe("in_line");
  });

  it("accepts a custom tolerance", () => {
    expect(comparePay(105, peers, 0.02).position).toBe("above");
  });

  it("says there is nothing to compare when the person is the only one in the role", () => {
    const result = comparePay(100, [100]);
    expect(result.position).toBe("no_peers");
  });
});
