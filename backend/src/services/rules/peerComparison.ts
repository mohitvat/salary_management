// Compares a salary with peers.
import { percentileRank, summarize, type PayStats } from "../../utils/stats.js";

export type PayPosition = "below" | "in_line" | "above" | "no_peers";

export interface PayComparison {
  position: PayPosition;
  stats: PayStats;
  percentile: number;
  differenceFromMedianPct: number;
  tolerancePct: number;
}

export const DEFAULT_TOLERANCE = 0.1;

export function comparePay(amount: number, peerAmounts: readonly number[], tolerance = DEFAULT_TOLERANCE): PayComparison {
  const group = peerAmounts.length > 0 ? peerAmounts : [amount];
  const stats = summarize(group)!;
  const difference = stats.median === 0 ? 0 : (amount - stats.median) / stats.median;
  const EPSILON = 1e-9;

  let position: PayPosition;
  if (stats.count < 2) position = "no_peers";
  else if (difference < -tolerance - EPSILON) position = "below";
  else if (difference > tolerance + EPSILON) position = "above";
  else position = "in_line";

  return {
    position,
    stats,
    percentile: percentileRank(amount, group)!,
    differenceFromMedianPct: difference * 100,
    tolerancePct: tolerance * 100,
  };
}
