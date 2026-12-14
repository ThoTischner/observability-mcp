import { request } from "@playwright/test";

const BASE = process.env.OMCP_UI_BASE || "http://localhost:3000";

// API request context for the anonymous demo stack that passes the
// double-submit CSRF check (src/auth/csrf.ts): any GET issues the
// omcp-csrf cookie, and every mutating /api/* call must echo it back
// in X-CSRF-Token. Without it writes answer 403 csrf_token_mismatch.
export async function apiContext() {
  const bootstrap = await request.newContext({ baseURL: BASE });
  await bootstrap.get("/api/sources");
  const state = await bootstrap.storageState();
  await bootstrap.dispose();
  const token = state.cookies.find((c) => c.name === "omcp-csrf")?.value;
  if (!token) throw new Error("server did not issue an omcp-csrf cookie");
  return request.newContext({
    baseURL: BASE,
    storageState: state,
    extraHTTPHeaders: { "X-CSRF-Token": token },
  });
}

// Seed a fixture via PUT and fail right here if the server refuses it.
// An unchecked seed hides the real cause (e.g. a CSRF 403) behind a
// confusing downstream 404 several assertions later.
export async function mustPut(api, url, options) {
  const res = await api.put(url, options);
  if (!res.ok()) {
    throw new Error(`seed PUT ${url} failed: ${res.status()} ${await res.text()}`);
  }
  return res;
}
