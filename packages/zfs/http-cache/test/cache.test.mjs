import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cacheBudget,
  createCache,
  createPublicJsonFetcher,
} from "../src/index.ts";

test("Cache budget defaults to 64 MiB, accepts zero and rejects invalid limits", () => {
  assert.equal(cacheBudget(), 64 * 1024 ** 2);
  assert.equal(cacheBudget("8"), 8 * 1024 ** 2);
  for (const invalid of ["-1", "NaN", "Infinity", "1.5", "1e100"]) {
    assert.throws(() => cacheBudget(invalid));
  }
  const cache = createCache(cacheBudget("0"));
  cache.set("a", "1", new ArrayBuffer(1));
  assert.equal(cache.get("a"), undefined);
});

test("reads refresh recency and larger entries evict as many resources as needed", () => {
  const cache = createCache(3000);
  for (const key of ["a", "b"]) {
    cache.set(key, "1", new ArrayBuffer(1000));
  }
  assert.equal(cache.get("a").etag, "1");
  cache.set("c", "1", new ArrayBuffer(1000));
  assert.equal(cache.get("b"), undefined);
  assert.ok(cache.get("a"));
  cache.set("d", "1", new ArrayBuffer(2500));
  assert.equal(cache.get("a"), undefined);
  assert.equal(cache.get("c"), undefined);
  assert.ok(cache.get("d"));
});

test("replacement releases bytes and oversized updates drop only the old version", () => {
  const cache = createCache(3000);
  cache.set("a", "1", new ArrayBuffer(1000));
  cache.set("b", "1", new ArrayBuffer(1000));
  cache.set("b", "2", new ArrayBuffer(1200));
  assert.equal(cache.get("b").etag, "2");
  cache.set("b", "3", new ArrayBuffer(4000));
  assert.equal(cache.get("b"), undefined);
  assert.ok(cache.get("a"));
});
test("revalidates cached responses and evicts pages on 404", async () => {
  const tags = [];
  const replies = [
    new Response('{"value":1}', { headers: { etag: '"a"' } }),
    new Response(null, { status: 304 }),
    new Response(null, { status: 404 }),
    new Response('{"value":2}'),
  ];
  const read = createPublicJsonFetcher(1024, (_, opts) => {
    tags.push(new Headers(opts.headers).get("If-None-Match"));
    return replies.shift();
  });
  const get = () =>
    read(new URL("https://example.org/page"), { parse: (v) => v.value });
  assert.equal((await get()).data, 1);
  assert.equal((await get()).data, 1);
  assert.equal((await get()).ok, false);
  assert.equal((await get()).data, 2);
  assert.deepEqual(tags, [null, '"a"', '"a"', null]);
});
