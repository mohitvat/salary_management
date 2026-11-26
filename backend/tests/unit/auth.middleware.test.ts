// Tests for the login check.
import { describe, expect, it } from "vitest";
import request from "supertest";
import { SignJWT } from "jose";
import { createApp } from "../../src/app.js";
import { supabaseVerifier } from "../../src/middlewares/auth.middleware.js";
import type { Sql } from "../../src/db/client.js";

const SUPABASE_URL = "https://example.supabase.co";
const SECRET = "test-secret-that-is-at-least-32-characters-long";

const app = createApp({
  sql: {} as Sql,
  verifyToken: supabaseVerifier({ supabaseUrl: SUPABASE_URL, jwtSecret: SECRET }),
  corsOrigins: ["http://localhost:5173"],
  today: () => "2026-11-23",
});

function token(overrides: { issuer?: string; audience?: string; expiresIn?: string; secret?: string } = {}) {
  return new SignJWT({ email: "hr@acme.com", role: "authenticated" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("user-1")
    .setIssuer(overrides.issuer ?? `${SUPABASE_URL}/auth/v1`)
    .setAudience(overrides.audience ?? "authenticated")
    .setIssuedAt()
    .setExpirationTime(overrides.expiresIn ?? "1h")
    .sign(new TextEncoder().encode(overrides.secret ?? SECRET));
}

describe("login protection", () => {
  it("leaves the health check open", async () => {
    await request(app).get("/health").expect(200, { ok: true });
  });

  it("rejects requests with no token", async () => {
    await request(app).get("/employees").expect(401);
    await request(app).get("/insights").expect(401);
  });

  it("rejects a garbage token", async () => {
    await request(app).get("/employees").set("Authorization", "Bearer not-a-jwt").expect(401);
  });

  it("rejects a token signed with the wrong secret", async () => {
    const t = await token({ secret: "another-secret-that-is-at-least-32-chars" });
    await request(app).get("/employees").set("Authorization", `Bearer ${t}`).expect(401);
  });

  it("rejects a token from another Supabase project", async () => {
    const t = await token({ issuer: "https://other.supabase.co/auth/v1" });
    await request(app).get("/employees").set("Authorization", `Bearer ${t}`).expect(401);
  });

  it("rejects an expired token", async () => {
    const t = await token({ expiresIn: "-1m" });
    await request(app).get("/employees").set("Authorization", `Bearer ${t}`).expect(401);
  });

  it("lets a valid token through", async () => {
    const t = await token();
    await request(app).get("/no-such-route").set("Authorization", `Bearer ${t}`).expect(404);
  });
});
