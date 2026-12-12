import assert from "node:assert/strict";
import { test } from "node:test";
import { asBool, asDate, nextVisitOn } from "../src/lib/dates.ts";

test("weekly and monthly dates stay on the calendar", () => {
  assert.equal(nextVisitOn("2026-12-14", "weekly"), "2026-12-21");
  assert.equal(nextVisitOn("2027-01-12", "monthly"), "2027-02-12");
  assert.equal(nextVisitOn("2027-01-31", "monthly"), "2027-03-03");
});

test("date and boolean coercion", () => {
  assert.equal(asDate("2026-12-14"), "2026-12-14");
  assert.equal(asDate(new Date("2026-12-14T00:00:00.000Z")), "2026-12-14");
  assert.equal(asBool(true), true);
  assert.equal(asBool("f"), false);
  assert.equal(asBool("t"), true);
});
