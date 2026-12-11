import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultSettings, localTehranTime, salesOpen } from "../src/site/storeControl.ts";

test("official holidays close sales at Tehran midnight without manual settings", () => {
  assert.equal(salesOpen(defaultSettings, new Date("2026-12-22T20:29:59Z")), true);
  assert.equal(salesOpen(defaultSettings, new Date("2026-12-22T20:30:00Z")), false);
  assert.equal(salesOpen(defaultSettings, new Date("2026-12-23T20:30:00Z")), true);
  assert.equal(salesOpen(defaultSettings, new Date("2028-02-27T09:00:00Z")), false);
});

test("sales schedule follows Tehran time and closing boundary", () => {
  const settings = { ...defaultSettings, scheduled: true, days: ["Thu"] };
  assert.equal(salesOpen(settings, new Date("2026-12-03T05:30:00Z")), true);
  assert.equal(salesOpen(settings, new Date("2026-12-03T05:29:00Z")), false);
  assert.equal(salesOpen(settings, new Date("2026-12-03T13:30:00Z")), false);
});

test("Friday is always closed, including legacy schedules that select it", () => {
  const friday = new Date("2026-12-04T07:30:00Z");
  assert.equal(salesOpen(defaultSettings, friday), false);
  assert.equal(salesOpen({ ...defaultSettings, scheduled: true, days: ["Fri"] }, friday), false);
  assert.equal(salesOpen(defaultSettings, new Date("2026-12-04T20:30:00Z")), true);
});

test("holidays, manual suspension and daily confirmation take priority", () => {
  const now = new Date("2026-12-03T07:30:00Z");
  const { date } = localTehranTime(now);
  assert.equal(salesOpen({ ...defaultSettings, suspended: true }, now), false);
  assert.equal(salesOpen({ ...defaultSettings, holidays: [date] }, now), false);
  assert.equal(salesOpen({ ...defaultSettings, requireConfirmation: true }, now), false);
  assert.equal(salesOpen({ ...defaultSettings, requireConfirmation: true, confirmedDate: date }, now), true);
  assert.equal(salesOpen({ ...defaultSettings, requireConfirmation: true, confirmedDate: date }, new Date("2026-12-04T07:30:00Z")), false);
});
