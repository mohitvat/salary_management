// Pay insights API calls.
import type { InsightFilters, InsightGroup } from "../types/insight.types";
import { request, toQuery } from "./apiClient";

export const getInsights = (filters: InsightFilters) => request<{ groups: InsightGroup[] }>(`/insights${toQuery(filters)}`);
