import { routing } from "@project/i18n";
import { messages } from "@project/i18n/messages";
import { getRequestConfig } from "next-intl/server";

export const createRequestConfig = (
	getLocale: () => Promise<string | undefined>,
) =>
	getRequestConfig(async ({ locale: override }) => {
		const segment = override ?? (await getLocale());
		const locale = (routing.find(segment) ?? routing.fallback).id;
		return { locale, messages: messages[locale], timeZone: "UTC" };
	});
