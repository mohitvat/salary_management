// Employee API routes.
import { Router } from "express";
import type { EmployeeController } from "../controllers/employee.controller.js";

export function employeeRoutes(controller: EmployeeController) {
  const router = Router();
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.getById);
  router.patch("/:id", controller.update);
  router.post("/:id/salaries", controller.addSalary);
  router.get("/:id/peers", controller.getPeers);
  return router;
}
