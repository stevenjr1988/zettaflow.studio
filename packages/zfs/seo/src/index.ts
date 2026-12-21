import type { Locales } from "@zfs/i18n";
export const createSeo = (origin: string, routing: Locales) => {
	const homeLocales = routing.locales.map((locale) => locale.id);

	// Use the same canonical URLs for HTML and XML, including bare English paths.
	const pageAlternates = (
		path: string,
		availableLocales: readonly string[],
	) => {
		const versions = routing.locales
			.filter((locale) => availableLocales.includes(locale.id))
			.map((locale) => {
				const tag = new Intl.Locale(locale.id);
				const language = routing.locales.some(
					(other) =>
						other.id !== locale.id &&
						new Intl.Locale(other.id).language === tag.language,
				)
					? locale.id
					: [tag.language, tag.script].filter(Boolean).join("-");
				const url = new URL(routing.href(path, locale), origin).href;
				return { id: locale.id, language, url };
			});
		const languages: Record<string, string> = Object.fromEntries(
			versions.map((v) => [v.language, v.url]),
		);
		const fallback = versions.find((v) => v.id === routing.fallback.id);
		if (fallback) {
			languages["x-default"] = fallback.url;
		}
		return { versions, languages };
	};

	const pageMetadata = (
		path: string,
		segment: string,
		availableLocales: readonly string[],
	) => {
		const { versions, languages } = pageAlternates(path, availableLocales);
		const canonical = versions.find(
			(v) => v.id === routing.find(segment)?.id,
		)?.url;
		return { alternates: { canonical, languages } };
	};

	const sitemapEntries = ({
		path,
		availableLocales,
	}: {
		path: string;
		availableLocales: readonly string[];
	}) => {
		const { versions, languages } = pageAlternates(path, availableLocales);
		return versions.map(({ url }) => ({ url, alternates: { languages } }));
	};
	return { homeLocales, pageAlternates, pageMetadata, sitemapEntries };
};
