import { timingSafeEqual } from "node:crypto";
import { revision } from "@cms-example/model";
import { languages } from "@cms-example/model/languages";
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { list, save } from "../db/content";
export const editor = new OpenAPIHono();
editor.use("/pages", async (c, next) => {
  c.header("Cache-Control", "private, no-store");
  const secret = process.env.CMS_EDITOR_TOKEN;
  const actual = Buffer.from(c.req.header("Authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (
    !secret ||
    secret.length < 32 ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    return c.json({ code: "UNAUTHORIZED" }, 401);
  }
  await next();
});
editor.openapi(
  createRoute({
    method: "get",
    path: "/pages",
    responses: {
      200: {
        description: "All revisions",
        content: { "application/json": { schema: revision.array() } },
      },
      401: { description: "Editor access required" },
    },
  }),
  async (c) => {
    return c.json(await list(), 200);
  },
);
editor.openapi(
  createRoute({
    method: "put",
    path: "/pages",
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: revision } },
      },
    },
    responses: {
      200: {
        description: "Saved translation",
        content: { "application/json": { schema: revision } },
      },
      400: { description: "Invalid translation" },
      401: { description: "Editor access required" },
      409: { description: "Duplicate slug" },
    },
  }),
  async (c) => {
    const input = c.req.valid("json");
    if (!languages.byId(input.locale)) {
      return c.body(null, 400);
    }
    const conflict = await save(input)
      .then(() => {
        return false;
      })
      .catch((error: unknown) => {
        if (
          error instanceof Error &&
          (error.cause as { code?: string })?.code === "23505"
        ) {
          return true;
        }
        throw error;
      });
    if (conflict) {
      return c.body(null, 409);
    }
    return c.json(input, 200);
  },
);
