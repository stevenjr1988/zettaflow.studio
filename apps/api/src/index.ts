import { serve } from "@hono/node-server";
import { app } from "./app";

serve({
  fetch: app.fetch,
  hostname: "127.0.0.1",
  port: Number(process.env.ZFS_API_PORT ?? 3002),
});
