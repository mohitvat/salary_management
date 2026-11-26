// Error type with an HTTP status code.
import type { RuleError } from "../services/rules/salary.rules.js";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: RuleError[],
  ) {
    super(message);
  }
}

export const notFound = (what = "Employee") => new HttpError(404, `${what} not found.`);

export function rulesFailed(errors: RuleError[]): never {
  throw new HttpError(422, errors.map((e) => e.message).join(" "), errors);
}
