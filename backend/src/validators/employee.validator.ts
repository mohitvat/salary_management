// Input checks for employee requests.
import { z } from "zod";
import { countryCode, isoDate, trimmed } from "./common.js";

export const EmployeeId = z.uuid();

export const ListEmployeesQuery = z.object({
  q: z.string().trim().max(100).optional(),
  country: countryCode.optional(),
  jobTitle: z.string().trim().max(200).optional(),
  department: z.string().trim().max(200).optional(),
  status: z.enum(["active", "left", "all"]).default("active"),
  sort: z.enum(["name", "-name", "hireDate", "-hireDate", "salary", "-salary"]).default("name"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

const amount = z.number({ error: "Salary must be a number." }).int("Salary must be a whole number of cents/paise.");
const currency = z.string().length(3).toUpperCase();
const reason = trimmed("Reason", 200);

export const SalaryChangeBody = z.object({
  amount,
  currency,
  effectiveFrom: isoDate,
  reason,
});

const employeeFields = {
  fullName: trimmed("Name"),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  jobTitle: trimmed("Job title"),
  department: trimmed("Department"),
  countryCode,
  hireDate: isoDate,
};

export const CreateEmployeeBody = z.object({
  ...employeeFields,
  salary: z.object({ amount, currency }),
});

export const UpdateEmployeeBody = z
  .object({
    ...employeeFields,
    status: z.enum(["active", "left"]),
    salary: SalaryChangeBody,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Nothing to update.");

export type ListEmployeesQuery = z.infer<typeof ListEmployeesQuery>;
export type CreateEmployeeBody = z.infer<typeof CreateEmployeeBody>;
export type UpdateEmployeeBody = z.infer<typeof UpdateEmployeeBody>;
export type SalaryChangeBody = z.infer<typeof SalaryChangeBody>;
