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
