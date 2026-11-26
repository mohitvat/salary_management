// Employee logic: add, edit, raises and peer comparison.
import type { Sql } from "../db/client.js";
import * as employeeRepo from "../repositories/employee.repository.js";
import * as salaryRepo from "../repositories/salary.repository.js";
import * as referenceRepo from "../repositories/reference.repository.js";
import { validateEmployeeUpdate, validateNewEmployee, validateSalaryChange } from "./rules/salary.rules.js";
import { comparePay } from "./rules/peerComparison.js";
import { employeeDto, salaryDto, statsInUsd } from "../mappers/employee.mapper.js";
import { HttpError, notFound, rulesFailed } from "../utils/httpError.js";
import type {
  CreateEmployeeBody,
  ListEmployeesQuery,
  SalaryChangeBody,
  UpdateEmployeeBody,
} from "../validators/employee.validator.js";

export function createEmployeeService({ sql, today }: { sql: Sql; today: () => string }) {
  async function getDetail(id: string) {
    const emp = await employeeRepo.getEmployee(sql, id);
    if (!emp) throw notFound();
    const history = await salaryRepo.getSalaryHistory(sql, id);
    return {
      ...employeeDto(emp),
      countryCurrency: emp.countryCurrency,
      salaries: history.map((s, i) => salaryDto(s, history[i - 1])).reverse(),
    };
  }

  async function list(filters: ListEmployeesQuery) {
    const { rows, total } = await employeeRepo.listEmployees(sql, filters);
    return { items: rows.map(employeeDto), total, page: filters.page, pageSize: filters.pageSize };
  }

  async function create(body: CreateEmployeeBody) {
    const country = await referenceRepo.getCountry(sql, body.countryCode);
    if (!country) rulesFailed([{ field: "countryCode", message: "Unknown country." }]);

    const errors = validateNewEmployee(
      { hireDate: body.hireDate, countryCurrency: country.currency, salary: body.salary },
      today(),
    );
    if (errors.length) rulesFailed(errors);

    const id = await sql.begin(async (tx) => {
      const id = await employeeRepo.insertEmployee(tx, body);
      await salaryRepo.insertSalary(tx, id, { ...body.salary, effectiveFrom: body.hireDate, reason: "Starting salary" });
      return id;
    });
    return getDetail(id);
  }

  async function update(id: string, body: UpdateEmployeeBody) {
    await sql.begin(async (tx) => {
      const emp = await employeeRepo.getEmployee(tx, id);
      if (!emp) throw notFound();
      const bounds = await salaryRepo.getSalaryBounds(tx, id);

      const movingCountry = body.countryCode !== undefined && body.countryCode !== emp.countryCode;
      const movingTo = movingCountry ? await referenceRepo.getCountry(tx, body.countryCode!) : null;
      if (movingCountry && !movingTo) rulesFailed([{ field: "countryCode", message: "Unknown country." }]);

      const errors = validateEmployeeUpdate(
        body,
        {
          hireDate: emp.hireDate,
          countryCode: emp.countryCode,
          earliestEffectiveFrom: bounds.earliest,
          latestEffectiveFrom: bounds.latest,
        },
        { newCountryCurrency: movingTo?.currency ?? null },
        today(),
      );
      if (errors.length) rulesFailed(errors);

      await employeeRepo.updateEmployee(tx, id, body);
      if (movingTo && body.salary) await salaryRepo.insertSalary(tx, id, body.salary);
    });
    return getDetail(id);
  }

  async function addSalary(id: string, body: SalaryChangeBody) {
    await sql.begin(async (tx) => {
      if (!(await employeeRepo.lockEmployee(tx, id))) throw notFound();
      const emp = (await employeeRepo.getEmployee(tx, id))!;
      const bounds = await salaryRepo.getSalaryBounds(tx, id);

      const errors = validateSalaryChange(
        body,
        {
          hireDate: emp.hireDate,
          countryCurrency: emp.countryCurrency,
          latestEffectiveFrom: bounds.latest,
          status: emp.status,
        },
        today(),
      );
      if (errors.length) rulesFailed(errors);
      await salaryRepo.insertSalary(tx, id, body);
    });
    return getDetail(id);
  }

  async function getPeerComparison(id: string) {
    const emp = await employeeRepo.getEmployee(sql, id);
    if (!emp) throw notFound();
    if (emp.salaryAmount === null || emp.salaryCurrency === null) {
      throw new HttpError(422, "This employee has no salary yet.");
    }

    const peers = await employeeRepo.getPeers(sql, {
      id,
      countryCode: emp.countryCode,
      jobTitle: emp.jobTitle,
      currency: emp.salaryCurrency,
    });
    const comparison = comparePay(emp.salaryAmount, peers.map((p) => p.amount));

    return {
      jobTitle: emp.jobTitle,
      countryCode: emp.countryCode,
      countryName: emp.countryName,
      currency: emp.salaryCurrency,
      amount: emp.salaryAmount,
      ...comparison,
      statsUsd: statsInUsd(comparison.stats, emp.rateToUsd!),
      peers: peers.map((p) => ({ ...p, isSelf: p.id === id })),
    };
  }

  return { list, getDetail, create, update, addSalary, getPeerComparison };
}

export type EmployeeService = ReturnType<typeof createEmployeeService>;
