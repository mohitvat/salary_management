// Turns errors into API error responses.
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/httpError.js";

const BODY_PARSER_ERRORS: Record<string, { status: number; message: string }> = {
  "entity.parse.failed": { status: 400, message: "The request body is not valid JSON." },
  "entity.too.large": { status: 413, message: "The request body is too large." },
};

const DUPLICATE_MESSAGES: [match: string, message: string][] = [
  ["email", "Another employee already uses this email."],
  ["effective_from", "There is already a salary entry on this date."],
];

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, fields: err.fields });
    return;
  }

  if (err instanceof ZodError) {
    const fields = err.issues.map((i) => ({ field: i.path.join(".") || "body", message: i.message }));
    res.status(400).json({ error: "Please check the highlighted fields.", fields });
    return;
  }

  const known = err as { type?: string; code?: string; constraint_name?: string };

  const bodyError = known.type ? BODY_PARSER_ERRORS[known.type] : undefined;
  if (bodyError) {
    res.status(bodyError.status).json({ error: bodyError.message });
    return;
  }

  if (known.code === "23505") {
    const constraint = known.constraint_name ?? "";
    const message = DUPLICATE_MESSAGES.find(([match]) => constraint.includes(match))?.[1] ?? "This would create a duplicate.";
    res.status(409).json({ error: message });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Not found." });
}
