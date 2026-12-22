import { OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
export const createApi = ({
  title,
  routes,
}: {
  title: string;
  routes: Record<string, OpenAPIHono>;
}) => {
  const app = new OpenAPIHono();
  for (const [prefix, router] of Object.entries(routes)) {
    app.route(prefix, router);
  }
  app.get("/health", (c) => {
    return c.json({ ok: true });
  });
  // Hono's 3.1 generator emits the subset shared with OpenAPI 3.2.
  app.doc31("/openapi.json", {
    openapi: "3.2.1",
    info: { title, version: "1.0.0" },
  });
  app.get("/docs", Scalar({ url: "/openapi.json" }));
  return app;
};
