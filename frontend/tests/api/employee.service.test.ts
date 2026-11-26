// Tests for employee API calls.
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import * as employeeService from "../../src/services/employee.service";
import { server } from "../helpers/server";
import { API, employee } from "../helpers/fixtures";

function capture(method: "get" | "post" | "patch", path: string) {
  const seen: { url?: URL; body?: unknown } = {};
  server.use(http[method](`${API}${path}`, async ({ request }) => {
    seen.url = new URL(request.url);
    if (method !== "get") seen.body = await request.json();
    return HttpResponse.json(employee);
  }));
  return seen;
}

describe("employee service", () => {
  it("lists employees with the filters in the query", async () => {
    const seen = capture("get", "/employees");
    await employeeService.getEmployees({ q: "asha", country: "IN", page: 2 });
    expect(Object.fromEntries(seen.url!.searchParams)).toEqual({ q: "asha", country: "IN", page: "2" });
  });

  it("adds an employee with POST", async () => {
    const seen = capture("post", "/employees");
    await employeeService.createEmployee({ fullName: "Asha" });
    expect(seen.body).toEqual({ fullName: "Asha" });
  });

  it("edits an employee with PATCH", async () => {
    const seen = capture("patch", `/employees/${employee.id}`);
    await employeeService.updateEmployee(employee.id, { status: "left" });
    expect(seen.body).toEqual({ status: "left" });
  });

  it("adds a salary to the employee's salaries", async () => {
    const seen = capture("post", `/employees/${employee.id}/salaries`);
    await employeeService.addSalary(employee.id, { amount: 1 });
    expect(seen.url!.pathname).toBe(`/employees/${employee.id}/salaries`);
  });

  it("loads peers for an employee", async () => {
    await expect(employeeService.getPeers(employee.id)).resolves.toMatchObject({ position: "below" });
  });
});
