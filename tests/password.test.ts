import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";

const SEEDED =
  "scrypt$a6bfb791a8f95d55de36dca118e015e6$e8d1e828a0b5c9b2a674ee7af57d4a04b912928e50c3a635f66c0c8d7c280e43";

test("seeded demo password verifies", async () => {
  assert.equal(await verifyPassword("tend-demo", SEEDED), true);
  assert.equal(await verifyPassword("tend-demo-nope", SEEDED), false);
});

test("a new hash verifies only that password", async () => {
  const stored = await hashPassword("another-demo");
  assert.equal(await verifyPassword("another-demo", stored), true);
  assert.equal(await verifyPassword("tend-demo", stored), false);
  assert.equal(await verifyPassword("another-demo", "not-a-hash"), false);
});
