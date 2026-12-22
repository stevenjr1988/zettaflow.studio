import { languages } from "@project/i18n";
import { messagesFor } from "@project/i18n/messages";
import { headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
export default getRequestConfig(async () => {
  const locale =
    (await headers()).get("x-project-locale") ?? languages.defaultLocale;
  return {
    locale,
    messages: await messagesFor(locale, "www"),
    timeZone: "UTC",
  };
});
