// Fake API server for tests. Tests can override any route with server.use().
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { API, employee, employeePage, insightGroup, lookups, peers } from "./fixtures";

export const server = setupServer(
  http.get(`${API}/health`, () => HttpResponse.json({ ok: true })),
  http.get(`${API}/lookups`, () => HttpResponse.json(lookups)),
  http.get(`${API}/employees`, () => HttpResponse.json(employeePage)),
  http.get(`${API}/employees/:id`, () => HttpResponse.json(employee)),
  http.get(`${API}/employees/:id/peers`, () => HttpResponse.json(peers)),
  http.get(`${API}/insights`, () => HttpResponse.json({ groups: [insightGroup] })),
);
