import assert from "node:assert/strict";
import test from "node:test";
import type { TestContext } from "node:test";
import { getStoredAssessmentIds } from "./assessmentAccess.ts";

function replaceGlobal(context: TestContext, name: string, value: unknown) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { configurable: true, value });
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, name, previous);
    else Reflect.deleteProperty(globalThis, name);
  });
}

test("stored report IDs keep the last valid occurrence of each ID", (context) => {
  replaceGlobal(context, "window", {});
  replaceGlobal(context, "localStorage", {
    getItem: () => JSON.stringify([7, 2, "3", -1, 7, 2147483648, 8]),
  });
  assert.deepEqual(getStoredAssessmentIds(), [2, 7, 8]);
});

test("stored report IDs retain only the newest 100 entries", (context) => {
  const ids = Array.from({ length: 102 }, (_, index) => index + 1);
  replaceGlobal(context, "window", {});
  replaceGlobal(context, "localStorage", {
    getItem: () => JSON.stringify(ids),
  });
  assert.deepEqual(getStoredAssessmentIds(), ids.slice(2));
});
