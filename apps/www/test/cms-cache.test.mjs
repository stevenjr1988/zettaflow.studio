import assert from "node:assert/strict";
import { test } from "node:test";
import { cmsCacheBudget, createCmsCache } from "../src/lib/cms-cache.ts";

test("CMS budget defaults to 64 MiB, accepts zero and rejects invalid limits", () => {
	assert.equal(cmsCacheBudget(), 64 * 1024 ** 2);
	assert.equal(cmsCacheBudget("8"), 8 * 1024 ** 2);
	for (const invalid of ["-1", "NaN", "Infinity", "1.5", "1e100"]) {
		assert.throws(() => cmsCacheBudget(invalid));
	}
	const cache = createCmsCache(cmsCacheBudget("0"));
	cache.set("a", "1", new ArrayBuffer(1));
	assert.equal(cache.get("a"), undefined);
});

test("reads refresh recency and larger entries evict as many resources as needed", () => {
	const cache = createCmsCache(3000);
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
	const cache = createCmsCache(3000);
	cache.set("a", "1", new ArrayBuffer(1000));
	cache.set("b", "1", new ArrayBuffer(1000));
	cache.set("b", "2", new ArrayBuffer(1200));
	assert.equal(cache.get("b").etag, "2");
	cache.set("b", "3", new ArrayBuffer(4000));
	assert.equal(cache.get("b"), undefined);
	assert.ok(cache.get("a"));
});
