// Pay insights API routes.
import { Router } from "express";
import type { InsightController } from "../controllers/insight.controller.js";

export function insightRoutes(controller: InsightController) {
  const router = Router();
  router.get("/", controller.getPayStats);
  return router;
}
