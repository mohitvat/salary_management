// Dropdown options API calls.
import type { Lookups } from "../types/lookup.types";
import { request } from "./apiClient";

export const getLookups = () => request<Lookups>("/lookups");
