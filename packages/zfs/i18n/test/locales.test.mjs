import assert from "node:assert/strict";
import { test } from "node:test";
import { createLocales } from "../src/index.ts";

test("links preserve the active prefix without a cookie redirect", () => {
	const { localizeHref } = createLocales(
		[
			{ id: "en-US", prefix: "en" },
			{ id: "he-IL", prefix: "he" },
			{ id: "zh-Hans-CN", prefix: "zh", aliases: ["zh-hans"] },
		],
		"en-US",
	);
	assert.equal(localizeHref("/", "he"), "/he");
	assert.equal(localizeHref("/about", "en-US"), "/about");
	assert.equal(localizeHref("/about", "en"), "/en/about");
	assert.equal(localizeHref("/?a=1#main", "zh"), "/zh?a=1#main");
	assert.equal(localizeHref("/zh-hans/about", "he"), "/zh/about");
	assert.equal(localizeHref("/about", "zh", "en-US"), "/en/about");
});

test("native names, scripts, and explicit overrides", () => {
	const { locales } = createLocales(
		[
			{ id: "en-US", prefix: "en" },
			{ id: "zh-Hans-CN", prefix: "zh", display: "zh-Hans" },
			{ id: "he-IL", prefix: "he" },
			{ id: "fr-FR", prefix: "fr" },
			{
				id: "en-GB",
				prefix: "uk",
				label: "British English",
				display: "en",
				dir: "rtl",
			},
			{ id: "und", prefix: "und" },
		],
		"en-US",
	);
	assert.deepEqual(
		locales.map(({ label, dir }) => [label, dir]),
		[
			["English", "ltr"],
			["简体中文", "ltr"],
			["עברית", "rtl"],
			["français", "ltr"],
			["British English", "rtl"],
			["und", "ltr"],
		],
	);
});

test("script fallback handles RTL without getTextInfo", (t) => {
	t.mock.method(Intl.Locale.prototype, "getTextInfo", () => ({}));
	const { locales } = createLocales(
		[
			{ id: "he-IL", prefix: "he" },
			{ id: "ar", prefix: "ar" },
			{ id: "en", prefix: "en" },
		],
		"en",
	);
	assert.deepEqual(
		locales.map(({ dir }) => dir),
		["rtl", "rtl", "ltr"],
	);
});
