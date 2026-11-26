// Types for employee data from the API.
import type { Money, Stats } from "./common.types";

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  countryCode: string;
  countryName: string;
  hireDate: string;
  status: "active" | "left";
  currentSalary: (Money & { effectiveFrom: string }) | null;
}

export interface SalaryEntry extends Money {
  id: string;
  effectiveFrom: string;
  reason: string;
  createdAt: string;
  changePct: number | null;
}

export interface EmployeeDetail extends Employee {
  countryCurrency: string;
  salaries: SalaryEntry[];
}

export interface EmployeePage {
  items: Employee[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PeerComparison {
  jobTitle: string;
  countryCode: string;
  countryName: string;
  currency: string;
  amount: number;
  position: "below" | "in_line" | "above" | "no_peers";
  stats: Stats;
  statsUsd: Omit<Stats, "count">;
  percentile: number;
  differenceFromMedianPct: number;
  tolerancePct: number;
  peers: { id: string; employeeCode: string; fullName: string; amount: number; hireDate: string; isSelf: boolean }[];
}

export interface EmployeeFilters {
  q?: string;
  country?: string;
  jobTitle?: string;
  department?: string;
  status?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}
