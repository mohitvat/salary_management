// Turns database rows into API responses.
import { toUsdMinor } from "../utils/money.js";
import type { EmployeeRow } from "../repositories/employee.repository.js";
import type { SalaryRow } from "../repositories/salary.repository.js";

export function employeeDto(row: EmployeeRow) {
  return {
    id: row.id,
    employeeCode: row.employeeCode,
    fullName: row.fullName,
    email: row.email,
    jobTitle: row.jobTitle,
    department: row.department,
    countryCode: row.countryCode,
    countryName: row.countryName,
    hireDate: row.hireDate,
    status: row.status,
    currentSalary:
      row.salaryAmount === null || row.salaryCurrency === null || row.rateToUsd === null
        ? null
        : {
            amount: row.salaryAmount,
            currency: row.salaryCurrency,
            effectiveFrom: row.salaryEffectiveFrom,
            amountUsd: toUsdMinor(row.salaryAmount, row.rateToUsd),
          },
  };
}

export function salaryDto(row: SalaryRow, previous?: SalaryRow) {
  return {
    id: row.id,
    amount: row.amount,
    currency: row.currency,
    amountUsd: toUsdMinor(row.amount, row.rateToUsd),
    effectiveFrom: row.effectiveFrom,
    reason: row.reason,
    createdAt: row.createdAt,
    changePct:
      previous && previous.currency === row.currency ? ((row.amount - previous.amount) / previous.amount) * 100 : null,
  };
}

type MoneyStats = { min: number; max: number; average: number; median: number };

export function statsInUsd(stats: MoneyStats, rateToUsd: number): MoneyStats {
  return {
    min: toUsdMinor(stats.min, rateToUsd),
    max: toUsdMinor(stats.max, rateToUsd),
    average: toUsdMinor(stats.average, rateToUsd),
    median: toUsdMinor(stats.median, rateToUsd),
  };
}
