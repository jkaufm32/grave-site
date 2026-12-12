import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";

test("a new hash verifies only that password", async () => {
  const stored = await hashPassword("another-secret-value");
  assert.equal(await verifyPassword("another-secret-value", stored), true);
  assert.equal(await verifyPassword("different-secret-value", stored), false);
  assert.equal(await verifyPassword("another-secret-value", "not-a-hash"), false);
  assert.equal(await verifyPassword("another-secret-value", "disabled"), false);
});
