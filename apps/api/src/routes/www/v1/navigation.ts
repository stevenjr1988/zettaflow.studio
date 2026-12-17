import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
	InvalidNavigationQuerySchema,
	NavigationQuerySchema,
	NavigationSchema,
} from "@project/contract";
import { isPublished, pages } from "./pages/fixtures";

const getNavigation = createRoute({
	method: "get",
	path: "/",
	tags: ["www"],
	summary: "List public header links in display order",
	request: { query: NavigationQuerySchema },
	responses: {
		304: { description: "If-None-Match matches the current ETag" },
		200: {
			description: "Localized navigation",
			content: { "application/json": { schema: NavigationSchema } },
		},
		400: {
			description: "Invalid navigation query",
			content: { "application/json": { schema: InvalidNavigationQuerySchema } },
		},
	},
});

export const navigation = new OpenAPIHono();
navigation.openapi(
	getNavigation,
	(c) => {
		const { locale } = c.req.valid("query");
		const links = [];
		for (const [path, page] of pages) {
			const translation = page.translations[locale];
			if (page.inNavigation && isPublished(translation)) {
				links.push({ path, linkTitle: translation.linkTitle });
			}
		}
		return c.json(links, 200);
	},
	(result, c) => {
		if (!result.success) {
			return c.json({ code: "INVALID_NAVIGATION_QUERY" as const }, 400);
		}
	},
);
