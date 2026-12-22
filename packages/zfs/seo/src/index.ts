type Version = { locale: string; slug: string };
type Routing = {
  defaultLocale: string;
  locales: readonly { id: string }[];
  href: (locale: string, slug?: string) => string;
};
export function createSeo(origin: string, routing: Routing) {
  const homeLocales = routing.locales.map(({ id }) => ({
    locale: id,
    slug: "",
  }));
  function url({ locale, slug }: Version) {
    return new URL(routing.href(locale, slug), origin).href;
  }
  function alternateLinks(versions: readonly Version[]) {
    const languages: Record<string, string> = {};
    for (const v of versions) {
      languages[v.locale] = url(v);
      if (v.locale === routing.defaultLocale)
        languages["x-default"] = languages[v.locale];
    }
    return languages;
  }
  function pageMetadata(current: Version, versions: readonly Version[]) {
    return {
      alternates: {
        canonical: url(current),
        languages: alternateLinks(versions),
      },
    };
  }
  function sitemapEntries(versions: readonly Version[]) {
    const languages = alternateLinks(versions);
    return versions.map((v) => ({ url: url(v), alternates: { languages } }));
  }
  return {
    homeLocales,
    pageMetadata,
    sitemapEntries,
    sitemapUrl: new URL("/sitemap.xml", origin).href,
  };
}
