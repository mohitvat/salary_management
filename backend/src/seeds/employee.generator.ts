// Makes fake employees for the demo.
import { randomUUID } from "node:crypto";
import { COUNTRIES, EXCHANGE_RATES } from "../config/constants.js";
import { majorToMinor, minorToMajor } from "../utils/money.js";
import { NAMES } from "./names.js";

export interface GeneratedSalary {
  id: string;
  amount: number;
  currency: string;
  effectiveFrom: string;
  reason: string;
}

export interface GeneratedEmployee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  countryCode: string;
  hireDate: string;
  status: "active" | "left";
  salaries: GeneratedSalary[];
}

export const ROLES = [
  { title: "Software Engineer", department: "Engineering", baseUsd: 120_000, weight: 18 },
  { title: "Senior Software Engineer", department: "Engineering", baseUsd: 160_000, weight: 10 },
  { title: "Staff Engineer", department: "Engineering", baseUsd: 205_000, weight: 2 },
  { title: "Engineering Manager", department: "Engineering", baseUsd: 185_000, weight: 3 },
  { title: "QA Engineer", department: "Engineering", baseUsd: 90_000, weight: 5 },
  { title: "DevOps Engineer", department: "Engineering", baseUsd: 130_000, weight: 4 },
  { title: "Data Scientist", department: "Data", baseUsd: 140_000, weight: 4 },
  { title: "Data Analyst", department: "Data", baseUsd: 85_000, weight: 3 },
  { title: "Product Manager", department: "Product", baseUsd: 145_000, weight: 4 },
  { title: "Product Designer", department: "Product", baseUsd: 115_000, weight: 3 },
  { title: "Account Executive", department: "Sales", baseUsd: 95_000, weight: 8 },
  { title: "Sales Development Rep", department: "Sales", baseUsd: 60_000, weight: 6 },
  { title: "Sales Manager", department: "Sales", baseUsd: 130_000, weight: 2 },
  { title: "Marketing Manager", department: "Marketing", baseUsd: 110_000, weight: 3 },
  { title: "Content Specialist", department: "Marketing", baseUsd: 65_000, weight: 2 },
  { title: "Support Specialist", department: "Customer Support", baseUsd: 50_000, weight: 8 },
  { title: "Support Team Lead", department: "Customer Support", baseUsd: 72_000, weight: 2 },
  { title: "Financial Analyst", department: "Finance", baseUsd: 85_000, weight: 3 },
  { title: "Accountant", department: "Finance", baseUsd: 75_000, weight: 2 },
  { title: "HR Generalist", department: "People", baseUsd: 70_000, weight: 2 },
  { title: "Recruiter", department: "People", baseUsd: 75_000, weight: 3 },
  { title: "Operations Manager", department: "Operations", baseUsd: 100_000, weight: 2 },
] as const;

const COUNTRY_MIX: Record<string, { weight: number; payFactor: number; roundTo: number }> = {
  US: { weight: 30, payFactor: 1.0, roundTo: 500 },
  IN: { weight: 25, payFactor: 0.25, roundTo: 10_000 },
  GB: { weight: 10, payFactor: 0.68, roundTo: 500 },
  DE: { weight: 8, payFactor: 0.72, roundTo: 500 },
  CA: { weight: 7, payFactor: 0.78, roundTo: 500 },
  AU: { weight: 5, payFactor: 0.76, roundTo: 500 },
  SG: { weight: 5, payFactor: 0.7, roundTo: 500 },
  BR: { weight: 10, payFactor: 0.3, roundTo: 1_000 },
};

function makeRng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    between: (min: number, max: number) => min + next() * (max - min),
    int: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)),
    pick: <T>(items: readonly T[]) => items[Math.floor(next() * items.length)],
    weighted: <T extends { weight: number }>(items: readonly T[]) => {
      const total = items.reduce((s, i) => s + i.weight, 0);
      let r = next() * total;
      for (const item of items) {
        r -= item.weight;
        if (r < 0) return item;
      }
      return items[items.length - 1];
    },
    normal: () => {
      let s = 0;
      for (let i = 0; i < 6; i++) s += next();
      return (s - 3) / Math.sqrt(0.5);
    },
  };
}

const DAY_MS = 86_400_000;
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const asciiSlug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");

export function generateEmployees({ count, seed, today }: { count: number; seed: number; today: string }): GeneratedEmployee[] {
  const rng = makeRng(seed);
  const todayMs = Date.parse(today);
  const earliestHireMs = Date.parse("2015-01-01");
  const latestHireMs = todayMs - 30 * DAY_MS;
  const countryList = COUNTRIES.map((c) => ({ ...c, ...COUNTRY_MIX[c.code] }));
  const emailCounts = new Map<string, number>();
  const result: GeneratedEmployee[] = [];

  for (let i = 1; i <= count; i++) {
    const country = rng.weighted(countryList);
    const role = rng.weighted(ROLES);
    const names = NAMES[country.code];
    const first = rng.pick(names.first);
    const last = rng.pick(names.last);
    const fullName = `${first} ${last}`;

    const emailBase = `${asciiSlug(first)}.${asciiSlug(last)}`;
    const seen = emailCounts.get(emailBase) ?? 0;
    emailCounts.set(emailBase, seen + 1);
    const email = `${emailBase}${seen === 0 ? "" : seen + 1}@acme.com`;

    const hireMs = latestHireMs - Math.pow(rng.next(), 1.6) * (latestHireMs - earliestHireMs);
    const hireDate = toIso(hireMs);

    let targetUsd = role.baseUsd * country.payFactor * Math.exp(0.12 * rng.normal());
    if (rng.next() < 0.015) targetUsd *= rng.between(1.5, 2.2);

    const raiseDates: string[] = [];
    const hireYear = Number(hireDate.slice(0, 4));
    for (let year = hireYear + 1; year <= Number(today.slice(0, 4)); year++) {
      const date = `${year}-04-01`;
      if (date > hireDate && date <= today && rng.next() < 0.7) raiseDates.push(date);
    }
    const kept = raiseDates.slice(-4);
    const raises = kept.map(() => {
      const promotion = rng.next() < 0.12;
      return promotion
        ? { factor: rng.between(1.1, 1.2), reason: "Promotion" }
        : rng.next() < 0.1
          ? { factor: rng.between(1.06, 1.12), reason: "Market adjustment" }
          : { factor: rng.between(1.03, 1.08), reason: "Annual raise" };
    });

    const rate = EXCHANGE_RATES[country.currency];
    const roundLocal = (usd: number) => Math.max(country.roundTo, Math.round(usd / rate / country.roundTo) * country.roundTo);

    let usd = raises.reduce((v, r) => v / r.factor, targetUsd);
    const salaries: GeneratedSalary[] = [];
    const push = (effectiveFrom: string, reason: string) => {
      let local = roundLocal(usd);
      const previous = salaries.at(-1);
      if (previous && majorToMinor(local) <= previous.amount) local = minorToMajor(previous.amount) + country.roundTo;
      salaries.push({ id: randomUUID(), amount: majorToMinor(local), currency: country.currency, effectiveFrom, reason });
    };
    push(hireDate, "Starting salary");
    kept.forEach((date, idx) => {
      usd *= raises[idx].factor;
      push(date, raises[idx].reason);
    });

    result.push({
      id: randomUUID(),
      employeeCode: `EMP-${String(i).padStart(5, "0")}`,
      fullName,
      email,
      jobTitle: role.title,
      department: role.department,
      countryCode: country.code,
      hireDate,
      status: rng.next() < 0.04 ? "left" : "active",
      salaries,
    });
  }
  return result;
}
