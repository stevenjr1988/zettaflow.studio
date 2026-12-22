import assert from "node:assert/strict";
import test from "node:test";
import { app } from "./app";

test("editor requires credentials before database access", async () => {
  for (const method of ["GET", "PUT"]) {
    const response = await app.request("/www/v1/editor/pages", { method });
    assert.equal(response.status, 401);
  }
});
