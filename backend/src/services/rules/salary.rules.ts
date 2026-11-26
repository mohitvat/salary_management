// Rules for valid salaries and employee changes.
export interface RuleError {
  field: string;
  message: string;
}

export interface SalaryInput {
  amount: number;
  currency: string;
  effectiveFrom: string;
}

export interface SalaryContext {
  hireDate: string;
  countryCurrency: string;
  latestEffectiveFrom: string | null;
  status?: "active" | "left";
}

function checkAmount(amount: number, field: string): RuleError[] {
  if (!Number.isInteger(amount)) return [{ field, message: "Salary must be a whole number of cents/paise." }];
  if (amount <= 0) return [{ field, message: "Salary must be more than zero." }];
  return [];
}

function checkCurrency(currency: string, countryCurrency: string, field: string): RuleError[] {
  return currency === countryCurrency
    ? []
    : [{ field, message: `Salary must be in ${countryCurrency}, the currency of the employee's country.` }];
}

export function validateSalaryChange(input: SalaryInput, ctx: SalaryContext, today: string, prefix = ""): RuleError[] {
  if (ctx.status === "left") {
    return [{ field: "status", message: "This employee has left. Mark them as active before changing their salary." }];
  }
  const errors = [
    ...checkAmount(input.amount, `${prefix}amount`),
    ...checkCurrency(input.currency, ctx.countryCurrency, `${prefix}currency`),
  ];

  const dateField = `${prefix}effectiveFrom`;
  if (input.effectiveFrom < ctx.hireDate) {
    errors.push({ field: dateField, message: `Salary cannot start before the hire date (${ctx.hireDate}).` });
  } else if (input.effectiveFrom > today) {
    errors.push({ field: dateField, message: "Salary changes cannot be dated in the future." });
  } else if (ctx.latestEffectiveFrom !== null && input.effectiveFrom <= ctx.latestEffectiveFrom) {
    errors.push({
      field: dateField,
      message: `A salary change must start after the current salary (${ctx.latestEffectiveFrom}). Past entries are kept as history and cannot be changed.`,
    });
  }
  return errors;
}

export interface NewEmployeeInput {
  hireDate: string;
  countryCurrency: string;
  salary: { amount: number; currency: string };
}

export function validateNewEmployee(input: NewEmployeeInput, today: string): RuleError[] {
  const errors: RuleError[] = [];
  if (input.hireDate > today) errors.push({ field: "hireDate", message: "Hire date cannot be in the future." });
  errors.push(
    ...checkAmount(input.salary.amount, "salary.amount"),
    ...checkCurrency(input.salary.currency, input.countryCurrency, "salary.currency"),
  );
  return errors;
}

export interface EmployeeUpdateInput {
  hireDate?: string;
  countryCode?: string;
  salary?: SalaryInput;
}

export interface CurrentEmployee {
  hireDate: string;
  countryCode: string;
  earliestEffectiveFrom: string | null;
  latestEffectiveFrom: string | null;
}

export function validateEmployeeUpdate(
  input: EmployeeUpdateInput,
  current: CurrentEmployee,
  lookup: { newCountryCurrency: string | null },
  today: string,
): RuleError[] {
  const errors: RuleError[] = [];
  const hireDate = input.hireDate ?? current.hireDate;

  if (input.hireDate !== undefined) {
    if (input.hireDate > today) {
      errors.push({ field: "hireDate", message: "Hire date cannot be in the future." });
    } else if (current.earliestEffectiveFrom !== null && input.hireDate > current.earliestEffectiveFrom) {
      errors.push({
        field: "hireDate",
        message: `Hire date cannot be after the first salary entry (${current.earliestEffectiveFrom}).`,
      });
    }
  }

  const movingCountry = input.countryCode !== undefined && input.countryCode !== current.countryCode;
  if (movingCountry) {
    if (!input.salary) {
      errors.push({ field: "salary", message: "Moving to another country needs a new salary in that country's currency." });
    } else if (lookup.newCountryCurrency) {
      errors.push(
        ...validateSalaryChange(
          input.salary,
          { hireDate, countryCurrency: lookup.newCountryCurrency, latestEffectiveFrom: current.latestEffectiveFrom },
          today,
          "salary.",
        ),
      );
    }
  }
  return errors;
}
