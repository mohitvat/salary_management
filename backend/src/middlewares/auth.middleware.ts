// Checks the login token on each request.
import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify, type JWTPayload } from "jose";

export type TokenVerifier = (token: string) => Promise<{ userId: string; email?: string }>;

export function supabaseVerifier(opts: { supabaseUrl: string; jwtSecret?: string }): TokenVerifier {
  const issuer = `${opts.supabaseUrl.replace(/\/$/, "")}/auth/v1`;
  const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));
  const secret = opts.jwtSecret ? new TextEncoder().encode(opts.jwtSecret) : null;

  return async (token) => {
    const { alg } = decodeProtectedHeader(token);
    const options = { issuer, audience: "authenticated" };
    let payload: JWTPayload;
    if (alg === "HS256") {
      if (!secret) throw new Error("HS256 token but no SUPABASE_JWT_SECRET configured");
      ({ payload } = await jwtVerify(token, secret, { ...options, algorithms: ["HS256"] }));
    } else {
      ({ payload } = await jwtVerify(token, jwks, options));
    }
    if (!payload.sub) throw new Error("Token has no subject");
    return { userId: payload.sub, email: typeof payload.email === "string" ? payload.email : undefined };
  };
}

export const devVerifier: TokenVerifier = async (token) => {
  if (token !== "dev") throw new Error("Invalid dev token");
  return { userId: "dev", email: "dev@localhost" };
};

export function requireAuth(verify: TokenVerifier) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization ?? "";
    const match = /^Bearer (.+)$/i.exec(header);
    if (!match) {
      res.status(401).json({ error: "Please log in." });
      return;
    }
    try {
      res.locals.user = await verify(match[1]);
      next();
    } catch {
      res.status(401).json({ error: "Your session has expired. Please log in again." });
    }
  };
}
