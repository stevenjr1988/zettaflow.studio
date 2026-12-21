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
	const applyLanguage = async (id: string) => {
		const locale = routing.find(id);
		if (!locale) {
			return;
		}
		const url = new URL(window.location.href);
		const { path } = routing.split(url.pathname);

		const maxAge = 365 * 24 * 60 * 60;
		const writeFallback = () => {
			// biome-ignore lint/suspicious/noDocumentCookie: Support browsers where Cookie Store is unavailable or rejects the write.
			document.cookie = `${cookieName}=${locale.id}; Path=/; Max-Age=${maxAge}; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`;
		};
		if (window.cookieStore) {
			await window.cookieStore
				.set({
					name: cookieName,
					value: locale.id,
					path: "/",
					expires: Date.now() + maxAge * 1000,
					sameSite: "lax",
				})
				.catch(writeFallback);
		} else {
			writeFallback();
		}

		url.pathname = routing.href(path, locale);
		if (url.href !== window.location.href) {
			navigate(`${url.pathname}${url.search}${url.hash}`);
		}
	};

	return <LanguageSelector {...props} onSelect={applyLanguage} />;
};
