// Date formatting helpers.
import { COMMON_TEXT } from "../constants/text/common.text";

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function tenure(hireDate: string, today = new Date()): string {
  const [y, m] = hireDate.split("-").map(Number);
  const months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (months < 12) return COMMON_TEXT.tenure.months(Math.max(months, 0));
  return COMMON_TEXT.tenure.years(Math.floor(months / 12));
}

export const todayIso = () => new Date().toLocaleDateString("en-CA");
