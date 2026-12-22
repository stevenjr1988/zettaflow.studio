import { createNextConfig } from "@zfs/next";
import createNextIntlPlugin from "next-intl/plugin";
import project from "../../project.json";

function segment(
  config:
    | boolean
    | { defaultLocale: string; locales: { prefix: string; id: string }[] },
) {
  if (typeof config === "boolean") return "default";
  const locale = config.locales.find((l) => l.id === config.defaultLocale);
  if (!locale || !/^[a-z0-9-]+$/.test(locale.prefix))
    throw Error("Invalid default locale");
  return locale.prefix;
}
export default createNextIntlPlugin()(
  createNextConfig("www", segment(project.i18n)),
);
