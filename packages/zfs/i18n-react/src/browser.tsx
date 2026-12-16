"use client";
import { createLocales } from "@zfs/i18n";
import {
	LanguageSelector,
	type LanguageSelectorProps,
} from "./LanguageSelector";

type Props = Omit<LanguageSelectorProps, "onSelect"> & {
	cookieName: string;
	defaultLocale: string;
	navigate: (href: string) => void;
};

export const BrowserLanguageSelector = ({
	cookieName,
	defaultLocale,
	navigate,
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
		if (props.homeInstead?.localeIds.includes(id)) {
			url.pathname = routing.href("/", locale);
			url.search = "";
			url.hash = "";
		} else {
			url.pathname = routing.href(path, locale);
		}
		if (url.href !== window.location.href) {
			navigate(`${url.pathname}${url.search}${url.hash}`);
		}
	};

	return <LanguageSelector {...props} onSelect={applyLanguage} />;
};
