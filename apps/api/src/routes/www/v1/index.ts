import { OpenAPIHono } from "@hono/zod-openapi";
import { etag } from "hono/etag";
import { navigation } from "./navigation";
import { pageRoutes } from "./pages/resolve";

export const wwwV1 = new OpenAPIHono();
wwwV1.use("*", etag());
wwwV1.route("/pages", pageRoutes);
wwwV1.route("/navigation", navigation);
