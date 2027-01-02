import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("health endpoint reports payments disabled", async () => {
  const response = await worker.fetch(new Request("https://api.example/health"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", payments: "disabled" });
});

test("payment creation remains disabled", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/payments/create", { method: "POST" }));
  assert.equal(response.status, 503);
});

test("unknown paths return 404", async () => {
  const response = await worker.fetch(new Request("https://api.example/unknown"));
  assert.equal(response.status, 404);
});
