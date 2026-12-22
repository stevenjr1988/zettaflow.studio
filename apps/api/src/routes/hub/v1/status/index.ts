import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { statusSchema } from "@zfs/contracts";
export const hub = new OpenAPIHono();
hub.openapi(
  createRoute({
    method: "get",
    path: "/status",
    tags: ["hub"],
    responses: {
      200: {
        description: "Service status",
        content: { "application/json": { schema: statusSchema } },
      },
    },
  }),
  (c) => c.json({ app: "hub", ok: true } as const, 200),
);
