import assert from "node:assert/strict";
import test from "node:test";
import { apiRequest } from "./queryClient.ts";

const respond: typeof globalThis.fetch = async () => new Response();

test("API requests send supplied falsy values as JSON", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch", respond);

  for (const value of [false, 0, "", null]) {
    await apiRequest("POST", "/example", value);
  }

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [, options] }) => options),
    ["false", "0", '""', "null"].map((body) => ({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      credentials: "include",
    })),
  );
});

test("API requests omit the body and content type when data is absent", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch", respond);
  await apiRequest("GET", "/example");
  const [, options] = fetch.mock.calls[0].arguments;
  assert.equal(options?.body, undefined);
  assert.equal(new Headers(options?.headers).has("Content-Type"), false);
});

test("API errors include response text or fall back to the HTTP status text", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch", respond);
  fetch.mock.mockImplementationOnce(async () => new Response("Invalid request", {
    status: 422,
  }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, {
    status: 503,
    statusText: "Service Unavailable",
  }), 1);
  await assert.rejects(apiRequest("POST", "/example"), { message: "422: Invalid request" });
  await assert.rejects(apiRequest("GET", "/example"), { message: "503: Service Unavailable" });
});
