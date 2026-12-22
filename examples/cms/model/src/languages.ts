import { createLocales } from "@zfs/i18n";
import config from "../../config.json" with { type: "json" };

const routing = createLocales(config.i18n);
export const languages = {
  ...routing,
  href: (locale: string, slug = "") => {
    return routing.href(locale, slug === "home" ? "" : slug);
  },
};
