import { createApi } from "@zfs/api";
import project from "../../../project.json" with { type: "json" };
import { hub } from "./routes/hub/v1/status";
import { www } from "./routes/www/v1/status";

export const app = createApi({
  title: project.title,
  routes: { "/hub/v1": hub, "/www/v1": www },
});
