import assert from "node:assert/strict";
import { test } from "node:test";
import { createCms } from "../src/index.ts";

test("navigation and pages can come from different CMS roots", async () => {
	const request = async (url, options) => {
		assert.equal(options.credentials, "omit");
		const routes = {
			"/shared/navigation?locale=en-US": [{ path: "/news", linkTitle: "News" }],
			"/client/pages/resolve?path=%2Fnews&locale=en-US": {
				title: "Client news",
				body: "Article",
				linkTitle: "News",
				availableLocales: ["en-US"],
			},
			"/client/pages/published": [
				{ path: "/news", availableLocales: ["en-US"] },
			],
		};
		const data = routes[url.pathname + url.search];
		assert.ok(data, url.href);
		return Response.json(data);
	};
	const shared = createCms("https://example.org/shared", { request });
	const client = createCms("https://example.org/client/", { request });
	const [link] = await shared.getNavigation("en-US");
	assert.equal(
		(await client.resolvePage(link.path, "en-US")).title,
		"Client news",
	);
	assert.equal((await client.getPublishedPages())[0].path, link.path);
});

test("clients with identical URLs keep their ETags and bodies separate", async () => {
	const source = (name) =>
		createCms("https://example.org/api/", {
			request: async (_, options) => {
				const tag = options.headers["If-None-Match"];
				if (tag) {
					assert.equal(tag, name);
					return new Response(null, { status: 304 });
				}
				return Response.json([{ path: "/", linkTitle: name }], {
					headers: { etag: name },
				});
			},
		});
	const a = source("A"),
		b = source("B");
	for (const cms of [a, b, a, b]) {
		assert.equal(
			(await cms.getNavigation("en-US"))[0].linkTitle,
			cms === a ? "A" : "B",
		);
	}
});
