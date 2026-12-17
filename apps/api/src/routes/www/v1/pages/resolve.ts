import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
	InvalidPageQuerySchema,
	PageContentSchema,
	PageErrorSchema,
	PageQuerySchema,
	PublishedPagesSchema,
} from "@project/contract";

import { isPublished, pages, publishedLocales } from "./fixtures";

const resolvePage = createRoute({
	method: "get",
	path: "/resolve",
	tags: ["www"],
	summary: "Resolve a public page by path and locale",
	request: { query: PageQuerySchema },
	responses: {
		304: { description: "If-None-Match matches the current ETag" },
		200: {
			description: "Localized page",
			content: { "application/json": { schema: PageContentSchema } },
		},
		400: {
			description: "Invalid page query",
			content: { "application/json": { schema: InvalidPageQuerySchema } },
		},
		404: {
			description: "Page or requested translation unavailable",
			content: { "application/json": { schema: PageErrorSchema } },
		},
	},
});

export const pageRoutes = new OpenAPIHono();
pageRoutes.openapi(
	createRoute({
		method: "get",
		path: "/published",
		tags: ["www"],
		summary: "List published paths and languages for the sitemap",
		responses: {
			304: { description: "If-None-Match matches the current ETag" },
			200: {
				description: "Published pages",
				content: { "application/json": { schema: PublishedPagesSchema } },
			},
		},
	}),
	(c) => {
		const entries = [];
		for (const [path, page] of pages) {
			const availableLocales = publishedLocales(page);
			if (availableLocales.length) {
				entries.push({ path, availableLocales });
			}
		}
		return c.json(entries, 200);
	},
);
pageRoutes.openapi(
	resolvePage,
	(c) => {
		const { path, locale } = c.req.valid("query");
		const page = pages.get(path);
		const availableLocales = page ? publishedLocales(page) : [];
		if (!page || !availableLocales.length) {
			return c.json({ code: "PAGE_NOT_FOUND" as const }, 404);
		}
		const translation = page.translations[locale];
		if (!isPublished(translation)) {
			return c.json(
				{ code: "TRANSLATION_MISSING" as const, availableLocales },
				404,
			);
		}
		return c.json(
			{
				linkTitle: translation.linkTitle,
				...translation.content,
				availableLocales,
			},
			200,
		);
	},
	(result, c) => {
		if (!result.success) {
			return c.json({ code: "INVALID_PAGE_QUERY" as const }, 400);
		}
	},
);
