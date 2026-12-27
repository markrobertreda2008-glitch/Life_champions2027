import test from "node:test";
import assert from "node:assert/strict";
import worker, { cairoClock, clockInZone, readingDayNumber } from "../src/index.js";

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

test("health endpoint does not claim scheduled notifications are configured without the secret", async () => {
  const response = await worker.fetch(new Request("https://worker.example/health"), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.notifications, "not_configured");
});

test("health endpoint reports notification credentials as configured when present", async () => {
  const response = await worker.fetch(new Request("https://worker.example/health"), { FIREBASE_SERVICE_ACCOUNT_JSON: "{}" });
  const body = await response.json();
  assert.equal(body.notifications, "configured");
});
