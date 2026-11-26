// Sample API data for tests.
import type { EmployeeDetail, EmployeePage, PeerComparison } from "../../src/types/employee.types";
import type { Lookups } from "../../src/types/lookup.types";
import type { InsightGroup } from "../../src/types/insight.types";

export const API = "http://api.test";

export const employee: EmployeeDetail = {
  id: "00000000-0000-4000-8000-00000000000a",
  employeeCode: "EMP-00001",
  fullName: "Asha Rao",
  email: "asha@acme.com",
  jobTitle: "Software Engineer",
  department: "Engineering",
  countryCode: "IN",
  countryName: "India",
  countryCurrency: "INR",
  hireDate: "2020-01-01",
  status: "active",
  currentSalary: { amount: 120_000_000, currency: "INR", amountUsd: 1_440_000, effectiveFrom: "2023-04-01" },
  salaries: [
    { id: "s2", amount: 120_000_000, currency: "INR", amountUsd: 1_440_000, effectiveFrom: "2023-04-01", reason: "Promotion", createdAt: "2023-04-01T00:00:00Z", changePct: 20 },
    { id: "s1", amount: 100_000_000, currency: "INR", amountUsd: 1_200_000, effectiveFrom: "2020-01-01", reason: "Starting salary", createdAt: "2020-01-01T00:00:00Z", changePct: null },
  ],
};

export const employeePage: EmployeePage = {
  items: [
    employee,
    { ...employee, id: "00000000-0000-4000-8000-00000000000b", employeeCode: "EMP-00002", fullName: "Bilal Khan", email: "bilal@acme.com", status: "left" },
  ],
  total: 2,
  page: 1,
  pageSize: 25,
};

export const lookups: Lookups = {
  countries: [
    { code: "IN", name: "India", currency: "INR", rateToUsd: 0.012 },
    { code: "GB", name: "United Kingdom", currency: "GBP", rateToUsd: 1.27 },
  ],
  jobTitles: ["Software Engineer", "Product Manager"],
  departments: ["Engineering", "Product"],
  roles: [
    { jobTitle: "Software Engineer", department: "Engineering" },
    { jobTitle: "Product Manager", department: "Product" },
  ],
};

export const peers: PeerComparison = {
  jobTitle: "Software Engineer",
  countryCode: "IN",
  countryName: "India",
  currency: "INR",
  amount: 120_000_000,
  position: "below",
  stats: { count: 3, min: 120_000_000, max: 200_000_000, average: 156_666_667, median: 150_000_000 },
  statsUsd: { min: 1_440_000, max: 2_400_000, average: 1_880_000, median: 1_800_000 },
  percentile: 16.7,
  differenceFromMedianPct: -20,
  tolerancePct: 10,
  peers: [
    { id: "c", employeeCode: "EMP-00003", fullName: "Chitra Iyer", amount: 200_000_000, hireDate: "2019-03-01", isSelf: false },
    { id: "b", employeeCode: "EMP-00002", fullName: "Bilal Khan", amount: 150_000_000, hireDate: "2021-06-01", isSelf: false },
    { id: employee.id, employeeCode: "EMP-00001", fullName: "Asha Rao", amount: 120_000_000, hireDate: "2020-01-01", isSelf: true },
  ],
};

export const insightGroup: InsightGroup = {
  countryCode: "IN",
  countryName: "India",
  jobTitle: "Software Engineer",
  department: "Engineering",
  currency: "INR",
  count: 400,
  min: 174_000_000,
  max: 541_000_000,
  average: 255_200_000,
  median: 250_500_000,
  usd: { min: 2_088_000, max: 6_492_000, average: 3_062_400, median: 3_006_000 },
};
