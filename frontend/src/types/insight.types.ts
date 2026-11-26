// Types for pay insights data from the API.
import type { Stats } from "./common.types";

export interface InsightGroup extends Stats {
  countryCode: string;
  countryName: string;
  jobTitle: string;
  department: string;
  currency: string;
  usd: Omit<Stats, "count">;
}

export interface InsightFilters {
  country?: string;
  jobTitle?: string;
  department?: string;
}
