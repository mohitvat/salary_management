// Money formatting helpers.
import { COMMON_TEXT } from "../constants/text/common.text";

const LOCALE_FOR: Record<string, string> = { INR: "en-IN" };

export function formatMoney(minor: number | null | undefined, currency: string, opts: { compact?: boolean } = {}): string {
  if (minor === null || minor === undefined) return COMMON_TEXT.noValue;
  return new Intl.NumberFormat(LOCALE_FOR[currency] ?? "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    notation: opts.compact ? "compact" : "standard",
  }).format(minor / 100);
}

export const toMinor = (major: number) => Math.round(major * 100);
export const toMajor = (minor: number) => minor / 100;

export function formatPct(pct: number): string {
  if (Math.abs(pct) < 0.05) return "0.0%";
  return `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

export function currencySymbol(currency: string): string {
  const parts = new Intl.NumberFormat(LOCALE_FOR[currency] ?? "en-US", { style: "currency", currency }).formatToParts(0);
  return parts.find((p) => p.type === "currency")?.value ?? currency;
}
