// Money helpers and USD conversion.
export const MINOR_UNITS_PER_MAJOR = 100;

export function toUsdMinor(amountMinor: number, rateToUsd: number): number {
  if (!Number.isFinite(rateToUsd) || rateToUsd <= 0) {
    throw new Error(`Invalid exchange rate: ${rateToUsd}`);
  }
  return Math.round(amountMinor * rateToUsd);
}

export function majorToMinor(amountMajor: number): number {
  return Math.round(amountMajor * MINOR_UNITS_PER_MAJOR);
}

export function minorToMajor(amountMinor: number): number {
  return amountMinor / MINOR_UNITS_PER_MAJOR;
}
