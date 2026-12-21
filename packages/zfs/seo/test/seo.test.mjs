import assert from "node:assert/strict";
import { test } from "node:test";
import { createLocales } from "@zfs/i18n";
import { createSeo } from "../src/index.ts";

test("metadata and sitemap share the app origin and published languages", () => {
	const routing = createLocales(
		[
			{ id: "en-US", prefix: "en" },
			{ id: "he-IL", prefix: "he" },
		],
		"en-US",
	);
	const seo = createSeo("https://client.example.org", routing);
	const path = "/news";
	const { alternates } = seo.pageMetadata(path, "he", seo.homeLocales);
	assert.equal(alternates.canonical, "https://client.example.org/he/news");
	assert.equal(
		alternates.languages["x-default"],
		"https://client.example.org/news",
	);
	assert.deepEqual(seo.sitemapEntries({ path, availableLocales: ["he-IL"] }), [
		{
			url: alternates.canonical,
			alternates: { languages: { he: alternates.canonical } },
		},
	]);
});
