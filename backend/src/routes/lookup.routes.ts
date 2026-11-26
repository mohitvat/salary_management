// Dropdown options API routes.
import { Router } from "express";
import type { LookupController } from "../controllers/lookup.controller.js";

export function lookupRoutes(controller: LookupController) {
  const router = Router();
  router.get("/", controller.getAll);
  return router;
}
