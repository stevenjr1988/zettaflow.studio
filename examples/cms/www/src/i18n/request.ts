import { languages } from "@cms-example/model/languages";
import { messagesFor } from "@cms-example/model/messages";
import { headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
export default getRequestConfig(async () => {
  const locale =
    (await headers()).get("x-project-locale") ?? languages.defaultLocale;
  return { locale, messages: await messagesFor(locale), timeZone: "UTC" };
});
