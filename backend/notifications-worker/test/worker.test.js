import test from "node:test";
import assert from "node:assert/strict";
import { cairoClock, clockInZone, readingDayNumber } from "../src/index.js";

test("Cairo clock converts the morning schedule correctly", () => {
  assert.deepEqual(cairoClock(new Date("2026-12-27T07:00:00.000Z")), {
    date: "2026-12-27", hour: 9, minute: 0
  });
});

test("Cairo clock converts the late-evening reminder correctly", () => {
  assert.deepEqual(cairoClock(new Date("2026-12-27T21:55:00.000Z")), {
    date: "2026-12-27", hour: 23, minute: 55
  });
});

test("clock uses the device-selected timezone for local reminders", () => {
  assert.deepEqual(clockInZone(new Date("2026-12-27T07:00:00.000Z"), "Europe/London"), {
    date: "2026-12-27", hour: 7, minute: 0
  });
});

test("reading reminder day maps calendar dates to the 365-day plan", () => {
  assert.equal(readingDayNumber("2027-01-01"), 1);
  assert.equal(readingDayNumber("2027-12-31"), 365);
  assert.equal(readingDayNumber("2026-12-31"), null);
  assert.equal(readingDayNumber("2028-01-01"), null);
});
