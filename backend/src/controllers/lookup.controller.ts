// Handles dropdown options API requests.
import type { Request, Response } from "express";
import type { LookupService } from "../services/lookup.service.js";

export function createLookupController(service: LookupService) {
  return {
    getAll: async (_req: Request, res: Response) => {
      res.json(await service.getLookups());
    },
  };
}

export type LookupController = ReturnType<typeof createLookupController>;
