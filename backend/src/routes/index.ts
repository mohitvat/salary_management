// Connects all API routes.
import { Router } from "express";
import type { Sql } from "../db/client.js";
import { createEmployeeService } from "../services/employee.service.js";
import { createInsightService } from "../services/insight.service.js";
import { createLookupService } from "../services/lookup.service.js";
import { createEmployeeController } from "../controllers/employee.controller.js";
import { createInsightController } from "../controllers/insight.controller.js";
import { createLookupController } from "../controllers/lookup.controller.js";
import { employeeRoutes } from "./employee.routes.js";
import { insightRoutes } from "./insight.routes.js";
import { lookupRoutes } from "./lookup.routes.js";

export function createApiRouter({ sql, today }: { sql: Sql; today: () => string }) {
  const router = Router();
  router.use("/employees", employeeRoutes(createEmployeeController(createEmployeeService({ sql, today }))));
  router.use("/insights", insightRoutes(createInsightController(createInsightService({ sql }))));
  router.use("/lookups", lookupRoutes(createLookupController(createLookupService({ sql }))));
  return router;
}
