import test from "node:test";
import assert from "node:assert/strict";
import { cairoClock } from "../src/index.js";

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
