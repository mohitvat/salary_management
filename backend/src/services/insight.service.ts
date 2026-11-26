// Pay insights logic.
import type { Sql } from "../db/client.js";
import * as insightRepo from "../repositories/insight.repository.js";
import { statsInUsd } from "../mappers/employee.mapper.js";
import type { InsightsQuery } from "../validators/insight.validator.js";

export function createInsightService({ sql }: { sql: Sql }) {
  async function getPayStats(filters: InsightsQuery) {
    const rows = await insightRepo.getInsights(sql, filters);
    return { groups: rows.map(({ rateToUsd, ...row }) => ({ ...row, usd: statsInUsd(row, rateToUsd) })) };
  }

  return { getPayStats };
}

export type InsightService = ReturnType<typeof createInsightService>;
