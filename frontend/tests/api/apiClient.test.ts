// Tests for sending requests to the backend.
import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { ApiError, checkHealth, request, toQuery } from "../../src/services/apiClient";
import { signOut } from "../../src/services/auth.service";
import { COMMON_TEXT } from "../../src/constants/text/common.text";
import { server } from "../helpers/server";
import { API } from "../helpers/fixtures";

describe("request", () => {
  it("sends the login token", async () => {
    let auth: string | null = null;
    server.use(http.get(`${API}/thing`, ({ request: req }) => {
      auth = req.headers.get("authorization");
      return HttpResponse.json({ ok: true });
    }));
    await expect(request("/thing")).resolves.toEqual({ ok: true });
    expect(auth).toBe("Bearer test-token");
  });

  it("sends JSON when there is a body", async () => {
    let contentType: string | null = null;
    let body: unknown;
    server.use(http.post(`${API}/thing`, async ({ request: req }) => {
      contentType = req.headers.get("content-type");
      body = await req.json();
      return HttpResponse.json({});
    }));
    await request("/thing", { method: "POST", body: JSON.stringify({ a: 1 }) });
    expect(contentType).toBe("application/json");
    expect(body).toEqual({ a: 1 });
  });

  it("turns an error response into an ApiError with field messages", async () => {
    server.use(http.post(`${API}/thing`, () =>
      HttpResponse.json({ error: "Rule broken.", fields: [{ field: "amount", message: "Too low." }] }, { status: 422 }),
    ));
    const err = await request("/thing", { method: "POST", body: "{}" }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 422, message: "Rule broken.", fields: [{ field: "amount", message: "Too low." }] });
  });

  it("uses a general message when the server gives none", async () => {
    server.use(http.get(`${API}/thing`, () => new HttpResponse(null, { status: 500 })));
    await expect(request("/thing")).rejects.toThrow(COMMON_TEXT.errors.requestFailed(500));
  });

  it("logs out when the session has expired", async () => {
    server.use(http.get(`${API}/thing`, () => HttpResponse.json({ error: "Expired" }, { status: 401 })));
    await expect(request("/thing")).rejects.toThrow("Expired");
    expect(vi.mocked(signOut)).toHaveBeenCalledOnce();
  });

  it("explains when the server can't be reached", async () => {
    server.use(http.get(`${API}/thing`, () => HttpResponse.error()));
    await expect(request("/thing")).rejects.toMatchObject({ status: 0, message: COMMON_TEXT.errors.network });
  });
});

describe("toQuery", () => {
  it("builds a query string and skips empty values", () => {
    expect(toQuery({ q: "asha rao", country: "", page: 2, jobTitle: undefined })).toBe("?q=asha+rao&page=2");
  });

  it("returns nothing when there are no values", () => {
    expect(toQuery({})).toBe("");
  });
});

describe("checkHealth", () => {
  it("succeeds when the server is up", async () => {
    await expect(checkHealth()).resolves.toBe(true);
  });

  it("fails when the server is not ready", async () => {
    server.use(http.get(`${API}/health`, () => new HttpResponse(null, { status: 503 })));
    await expect(checkHealth()).rejects.toThrow();
  });
});
