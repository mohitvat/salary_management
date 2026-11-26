// Pay insights data hook.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "../constants/queryKeys";
import { getInsights } from "../services/insight.service";
import type { InsightFilters } from "../types/insight.types";

export const useInsights = (filters: InsightFilters) =>
  useQuery({
    queryKey: queryKeys.insightList(filters),
    queryFn: () => getInsights(filters),
    placeholderData: keepPreviousData,
  });
