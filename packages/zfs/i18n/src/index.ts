export type LocaleConfig = {
	id: string;
	prefix: string;
	aliases?: readonly string[];
	/** Language tag for the native name, e.g. zh-Hans instead of zh-Hans-CN. */
	display?: string;
	label?: string;
	dir?: "ltr" | "rtl";
};

export type Locale = LocaleConfig & {
	label: string;
	dir: "ltr" | "rtl";
};

const nativeName = ({ id, display }: LocaleConfig, language: string) => {
	if (!Intl.DisplayNames?.supportedLocalesOf(id).length) {
		return id;
	}
	const names = new Intl.DisplayNames(id, {
		type: "language",
		fallback: "none",
	});
	return (display && names.of(display)) || names.of(language) || id;
};

const direction = (
	locale: Intl.Locale & { textInfo?: { direction: "ltr" | "rtl" } },
) => {
	const dir = locale.getTextInfo?.().direction ?? locale.textInfo?.direction;
	if (dir) {
		return dir;
	}
	// Older browsers expose neither version of the text info API.
	const script = locale.maximize().script;
	return [
		"Arab",
		"Hebr",
		"Thaa",
		"Nkoo",
		"Adlm",
		"Rohg",
		"Syrc",
		"Samr",
		"Mand",
	].includes(script ?? "")
		? "rtl"
		: "ltr";
};

const resolveLocale = (config: LocaleConfig): Locale => {
	const locale = new Intl.Locale(config.id);
	return {
		...config,
		label: config.label ?? nativeName(config, locale.language),
		dir: config.dir ?? direction(locale),
	};
};

export const createLocales = (
	configs: readonly LocaleConfig[],
	defaultId: string,
) => {
	const locales = configs.map(resolveLocale);
	const names = new Map<string, Locale>();
	for (const locale of locales) {
		if (
			![locale.prefix, ...(locale.aliases ?? [])].every((name) =>
				/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name),
			) ||
			(locale.dir !== "ltr" && locale.dir !== "rtl") ||
			Intl.getCanonicalLocales(locale.id)[0] !== locale.id
		) {
			throw new Error(`Invalid locale configuration for ${locale.id}`);
		}
		for (const name of [locale.id, locale.prefix, ...(locale.aliases ?? [])]) {
			const key = name.toLowerCase();
			if (names.has(key) && names.get(key) !== locale) {
				throw new Error(`Duplicate locale: ${key}`);
			}
			names.set(key, locale);
		}
	}
	const find = (value?: string) =>
		value ? names.get(value.toLowerCase()) : undefined;
	const fallback = locales.find((locale) => locale.id === defaultId);
	if (!fallback) {
		throw new Error("Unsupported default locale");
	}
	const split = (pathname: string) => {
		const segment = pathname.split("/")[1] ?? "";
		const explicit = find(segment);
		const path = explicit
			? pathname.slice(1 + segment.length) || "/"
			: pathname;
		return { explicit, path };
	};
	const href = (path: string, locale: Locale, explicitDefault = false) => {
		if (locale.id === fallback.id && !explicitDefault) {
			return path;
		}
		return `/${locale.prefix}${path === "/" ? "" : path}`;
	};
	const resolve = (pathname: string, preference?: string) => {
		const { explicit, path } = split(pathname);
		const locale = explicit ?? find(preference) ?? fallback;
		return {
			locale,
			path,
			target: href(path, locale, Boolean(explicit)),
			explicit: Boolean(explicit),
		};
	};
	// Bare English routes use the internal ID. Explicit /en links must stay explicit
	// even when the visitor has a different language saved.
	const localizeHref = (url: string, segment: string, override?: string) => {
		const end = url.search(/[?#]/);
		const pathname = end < 0 ? url : url.slice(0, end);
		const { explicit, path } = split(pathname);
		const locale = override ? find(override) : (explicit ?? find(segment));
		if (!locale) {
			throw new Error(`Unknown locale: ${override ?? segment}`);
		}
		return (
			href(
				path,
				locale,
				Boolean(override || explicit || segment === fallback.prefix),
			) + url.slice(pathname.length)
		);
	};
	return { locales, fallback, find, split, href, resolve, localizeHref };
};
export type Locales = ReturnType<typeof createLocales>;
