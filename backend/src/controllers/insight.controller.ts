// Handles pay insights API requests.
import type { Request, Response } from "express";
import type { InsightService } from "../services/insight.service.js";
import { InsightsQuery } from "../validators/insight.validator.js";

export function createInsightController(service: InsightService) {
  return {
    getPayStats: async (req: Request, res: Response) => {
      res.json(await service.getPayStats(InsightsQuery.parse(req.query)));
    },
  };
}

export type InsightController = ReturnType<typeof createInsightController>;
