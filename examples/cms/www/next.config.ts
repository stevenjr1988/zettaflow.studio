import { createNextConfig } from "@zfs/next";
import createNextIntlPlugin from "next-intl/plugin";
import config from "../config.json";

const fallback = config.i18n.locales.find((l) => {
  return l.id === config.i18n.defaultLocale;
});
if (!fallback) {
  throw Error("Missing example default locale");
}
export default createNextIntlPlugin()(createNextConfig("www", fallback.prefix));
