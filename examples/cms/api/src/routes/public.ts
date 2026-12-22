import {
  publishedGroups as groupsSchema,
  missingPage,
  navigation,
  page,
  publishedPage,
} from "@cms-example/model";
import { languages } from "@cms-example/model/languages";
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { etag } from "hono/etag";
import { lookup, publishedGroups, publishedLinks } from "../db/content";
export const publicPages = new OpenAPIHono();
publicPages.use("*", etag());
publicPages.openapi(
  createRoute({
    method: "get",
    path: "/pages/published",
    responses: {
      200: {
        description: "Published translations grouped by page",
        content: { "application/json": { schema: groupsSchema } },
      },
    },
  }),
  async (c) => {
    return c.json(await publishedGroups(), 200);
  },
);
publicPages.openapi(
  createRoute({
    method: "get",
    path: "/navigation",
    request: { query: page.pick({ locale: true }) },
    responses: {
      200: {
        description: "Published pages in this locale",
        content: { "application/json": { schema: navigation } },
      },
      404: { description: "Unknown locale" },
    },
  }),
  async (c) => {
    const { locale } = c.req.valid("query");
    if (!languages.byId(locale)) {
      return c.body(null, 404);
    }
    return c.json(await publishedLinks(locale), 200);
  },
);
publicPages.openapi(
  createRoute({
    method: "get",
    path: "/pages",
    request: { query: page.pick({ locale: true, slug: true }) },
    responses: {
      200: {
        description: "Published translation",
        content: { "application/json": { schema: publishedPage } },
      },
      404: {
        description: "No published translation",
        content: { "application/json": { schema: missingPage } },
      },
    },
  }),
  async (c) => {
    const { locale, slug } = c.req.valid("query");
    const result = languages.byId(locale) ? await lookup(locale, slug) : null;
    if (!result || "code" in result) {
      return c.json(
        missingPage.parse(result ?? { code: "PAGE_NOT_FOUND" }),
        404,
      );
    }
    return c.json(result, 200);
  },
);
