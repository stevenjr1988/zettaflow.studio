import { mergeMessages } from "@zfs/i18n";
import { languages } from "./index";

const load = async (id: string, app: "www" | "hub") => {
  const common = (await import(`../locales/${id}/common.json`)).default;
  const section =
    app === "www"
      ? (await import(`../locales/${id}/www/system.json`)).default
      : (await import(`../locales/${id}/hub/system.json`)).default;
  return { common, section };
};
export const messagesFor = async (id: string, app: "www" | "hub") => {
  if (!languages.byId(id)) {
    throw Error("Unsupported locale");
  }
  const base = await load(languages.defaultLocale, app);
  const localized = id === languages.defaultLocale ? base : await load(id, app);
  return {
    common: mergeMessages(base.common, localized.common),
    [app]: mergeMessages(base.section, localized.section),
  };
};
