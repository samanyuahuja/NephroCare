import assert from "node:assert/strict";
import test from "node:test";
import { formatReportDate } from "./reportFormatting.ts";

test("report dates fall back when missing or invalid", () => {
  for (const value of [null, "", "not a date", new Date(NaN)]) {
    assert.equal(formatReportDate(value, "en-US", "Unavailable"), "Unavailable");
  }
});

test("report dates fall back when the locale is malformed", () => {
  const date = new Date(2026, 0, 15, 12);
  assert.equal(formatReportDate(date, "not_a_locale", "Unavailable"), "Unavailable");
});

test("report dates use the requested locale for valid input", () => {
  const date = new Date(2026, 0, 15, 12);
  assert.equal(formatReportDate(date, "en-GB", "Unavailable"), "15 Jan 2026");
});
