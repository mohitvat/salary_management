// Turns API field errors into form errors.
import { ApiError } from "../services/apiClient";

export function fieldErrors(err: unknown, rename: Record<string, string> = {}): Record<string, string> {
  if (!(err instanceof ApiError)) return {};
  const out: Record<string, string> = {};
  for (const f of err.fields) out[rename[f.field] ?? f.field] = f.message;
  return out;
}
