// Sends requests to the backend with the login token.
import { API_URL } from "../constants/config";
import { COMMON_TEXT } from "../constants/text/common.text";
import type { FieldError } from "../types/common.types";
import { getAccessToken, signOut } from "./auth.service";

export class ApiError extends Error {
  status: number;
  fields: FieldError[];
  constructor(status: number, message: string, fields: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, COMMON_TEXT.errors.network);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) await signOut();
    throw new ApiError(res.status, body.error ?? COMMON_TEXT.errors.requestFailed(res.status), body.fields ?? []);
  }
  return body as T;
}

export function toQuery(params: object): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}

export async function checkHealth(): Promise<true> {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error("not ready");
  return true;
}
