import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { statusSchema } from "@zfs/contracts";
export const www = new OpenAPIHono();
www.openapi(
  createRoute({
    method: "get",
    path: "/status",
    tags: ["www"],
    responses: {
      200: {
        description: "Service status",
        content: { "application/json": { schema: statusSchema } },
      },
    },
  }),
  (c) => c.json({ app: "www", ok: true } as const, 200),
);
