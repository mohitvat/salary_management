// Dropdown options logic.
import type { Sql } from "../db/client.js";
import * as referenceRepo from "../repositories/reference.repository.js";

export function createLookupService({ sql }: { sql: Sql }) {
  const getLookups = () => referenceRepo.getLookups(sql);
  return { getLookups };
}

export type LookupService = ReturnType<typeof createLookupService>;
