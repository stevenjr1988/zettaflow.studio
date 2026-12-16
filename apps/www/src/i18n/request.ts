import { routing } from "@project/i18n";
import { messages } from "@project/i18n/messages";
import { getRequestConfig } from "next-intl/server";
export default getRequestConfig(async ({ requestLocale }) => {
	const locale = (routing.find(await requestLocale) ?? routing.fallback).id;
	return { locale, messages: messages[locale], timeZone: "UTC" };
});
