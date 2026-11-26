// Handles employee API requests.
import type { Request, Response } from "express";
import type { EmployeeService } from "../services/employee.service.js";
import { notFound } from "../utils/httpError.js";
import {
  CreateEmployeeBody,
  EmployeeId,
  ListEmployeesQuery,
  SalaryChangeBody,
  UpdateEmployeeBody,
} from "../validators/employee.validator.js";

function parseId(req: Request) {
  const parsed = EmployeeId.safeParse(req.params.id);
  if (!parsed.success) throw notFound();
  return parsed.data;
}

export function createEmployeeController(service: EmployeeService) {
  return {
    list: async (req: Request, res: Response) => {
      res.json(await service.list(ListEmployeesQuery.parse(req.query)));
    },

    getById: async (req: Request, res: Response) => {
      res.json(await service.getDetail(parseId(req)));
    },

    create: async (req: Request, res: Response) => {
      res.status(201).json(await service.create(CreateEmployeeBody.parse(req.body)));
    },

    update: async (req: Request, res: Response) => {
      const id = parseId(req);
      res.json(await service.update(id, UpdateEmployeeBody.parse(req.body)));
    },

    addSalary: async (req: Request, res: Response) => {
      const id = parseId(req);
      res.status(201).json(await service.addSalary(id, SalaryChangeBody.parse(req.body)));
    },

    getPeers: async (req: Request, res: Response) => {
      res.json(await service.getPeerComparison(parseId(req)));
    },
  };
}

export type EmployeeController = ReturnType<typeof createEmployeeController>;
