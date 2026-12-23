import assert from "node:assert/strict";
import test from "node:test";
import {
  formatReportDate,
  getRiskLabelClassName,
  withoutRiskSuffix,
} from "./reportFormatting.ts";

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

test("risk badge tones match whole words regardless of case and spacing", () => {
  assert.equal(getRiskLabelClassName("  VERY  HIGH Risk "), "risk-label risk-label--high");
  assert.equal(getRiskLabelClassName("Moderate Risk"), "risk-label risk-label--moderate");
  assert.equal(getRiskLabelClassName("Low Risk"), "risk-label risk-label--low");
  for (const value of [null, "", "Unknown Risk", "Highland"]) {
    assert.equal(getRiskLabelClassName(value), "risk-label");
  }
});

test("risk label text drops only the trailing risk suffix", () => {
  assert.equal(withoutRiskSuffix("  Very High  RISK  "), "Very High");
  assert.equal(withoutRiskSuffix(" Risk not assessed "), "Risk not assessed");
});
