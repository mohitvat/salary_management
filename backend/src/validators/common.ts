// Shared input checks.
import { z } from "zod";

export const isoDate = z.iso.date({ error: "Use a date like 2025-04-01." });
export const trimmed = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `${label} is too long.`);

export const countryCode = z.string().length(2).toUpperCase();
