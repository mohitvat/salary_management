// Employee API calls.
import type { EmployeeDetail, EmployeeFilters, EmployeePage, PeerComparison } from "../types/employee.types";
import { request, toQuery } from "./apiClient";

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export const getEmployees = (filters: EmployeeFilters) => request<EmployeePage>(`/employees${toQuery(filters)}`);

export const getEmployee = (id: string) => request<EmployeeDetail>(`/employees/${id}`);

export const getPeers = (id: string) => request<PeerComparison>(`/employees/${id}/peers`);

export const createEmployee = (body: unknown) => request<EmployeeDetail>("/employees", json("POST", body));

export const updateEmployee = (id: string, body: unknown) => request<EmployeeDetail>(`/employees/${id}`, json("PATCH", body));

export const addSalary = (id: string, body: unknown) => request<EmployeeDetail>(`/employees/${id}/salaries`, json("POST", body));
