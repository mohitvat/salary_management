// Employee data hooks: load, add, edit and raise.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../constants/queryKeys";
import * as employeeService from "../services/employee.service";
import type { EmployeeDetail, EmployeeFilters } from "../types/employee.types";

export const useEmployees = (filters: EmployeeFilters) =>
  useQuery({
    queryKey: queryKeys.employeeList(filters),
    queryFn: () => employeeService.getEmployees(filters),
    placeholderData: keepPreviousData,
  });

export const useEmployee = (id: string) =>
  useQuery({ queryKey: queryKeys.employee(id), queryFn: () => employeeService.getEmployee(id) });

export const usePeers = (id: string, enabled = true) =>
  useQuery({ queryKey: queryKeys.employeePeers(id), queryFn: () => employeeService.getPeers(id), enabled });

function useRefreshAfterSave() {
  const qc = useQueryClient();
  return (detail: EmployeeDetail) => {
    qc.setQueryData(queryKeys.employee(detail.id), detail);
    void qc.invalidateQueries({ queryKey: queryKeys.employees });
    void qc.invalidateQueries({ queryKey: queryKeys.peers });
    void qc.invalidateQueries({ queryKey: queryKeys.insights });
    void qc.invalidateQueries({ queryKey: queryKeys.lookups });
  };
}

export function useCreateEmployee() {
  const refresh = useRefreshAfterSave();
  return useMutation({ mutationFn: employeeService.createEmployee, onSuccess: refresh });
}

export function useUpdateEmployee(id: string) {
  const refresh = useRefreshAfterSave();
  return useMutation({ mutationFn: (body: unknown) => employeeService.updateEmployee(id, body), onSuccess: refresh });
}

export function useAddSalary(id: string) {
  const refresh = useRefreshAfterSave();
  return useMutation({ mutationFn: (body: unknown) => employeeService.addSalary(id, body), onSuccess: refresh });
}
