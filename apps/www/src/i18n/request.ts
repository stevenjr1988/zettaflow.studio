import { routing } from "@project/i18n";
import { messages } from "@project/i18n/messages";
import * as rootParams from "next/root-params";
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async ({ locale: override }) => {
	const segment = override ?? (await rootParams.locale());
	const locale = (routing.find(segment) ?? routing.fallback).id;
	return { locale, messages: messages[locale], timeZone: "UTC" };
});
