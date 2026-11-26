// Dropdown options hook.
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../constants/queryKeys";
import { getLookups } from "../services/lookup.service";

export const useLookups = () => useQuery({ queryKey: queryKeys.lookups, queryFn: getLookups });
