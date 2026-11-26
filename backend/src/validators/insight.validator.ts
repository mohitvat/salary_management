// Input checks for pay insights requests.
import { z } from "zod";
import { countryCode } from "./common.js";

export const InsightsQuery = z.object({
  country: countryCode.optional(),
  jobTitle: z.string().trim().max(200).optional(),
  department: z.string().trim().max(200).optional(),
});

export type InsightsQuery = z.infer<typeof InsightsQuery>;
