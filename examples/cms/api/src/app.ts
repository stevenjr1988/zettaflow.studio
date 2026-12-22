import { createApi } from "@zfs/api";
import { editor } from "./routes/editor";
import { publicPages } from "./routes/public";

publicPages.get("/status", (c) => {
  return c.json({ app: "www", ok: true });
});
export const app = createApi({
  title: "CMS Example",
  routes: { "/www/v1/editor": editor, "/www/v1": publicPages },
});
