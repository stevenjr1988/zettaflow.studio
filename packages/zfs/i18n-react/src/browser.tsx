"use client";
import { createLocales } from "@zfs/i18n";
import {
	LanguageSelector,
	type LanguageSelectorProps,
} from "./LanguageSelector";

type Props = Omit<LanguageSelectorProps, "onSelect"> & {
	cookieName: string;
	defaultLocale: string;
};

export const BrowserLanguageSelector = ({
	cookieName,
	defaultLocale,
	...props
}: Props) => {
	const routing = createLocales(props.locales, defaultLocale);
	const applyLanguage = (id: string) => {
		const locale = routing.find(id);
		if (!locale) {
			return;
		}
		const url = new URL(window.location.href);
		const { path } = routing.split(url.pathname);
		// biome-ignore lint/suspicious/noDocumentCookie: Persist synchronously before navigation, including on browsers without Cookie Store.
		document.cookie = `${cookieName}=${locale.id}; Path=/; Max-Age=31536000; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`;
		url.pathname = routing.href(path, locale);
		if (url.href !== window.location.href) {
			window.location.assign(url.href);
		}
	};

	return <LanguageSelector {...props} onSelect={applyLanguage} />;
};
