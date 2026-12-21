import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheBudget, createCache } from "../src/index.ts";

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
