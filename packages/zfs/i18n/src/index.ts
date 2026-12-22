type Entry = { id: string; prefix: string; aliases?: string[] };
type Config = { defaultLocale: string; locales: Entry[] };
export function createLocales(input: Config | boolean) {
  if (input === true) throw Error("Configure locales or set i18n to false");
  const { defaultLocale, locales } = input || {
    defaultLocale: "en-US",
    locales: [{ id: "en-US", prefix: "" }],
  };
  const prefixes = new Map<string, Entry>();
  for (const item of locales) {
    if (Intl.getCanonicalLocales(item.id)[0] !== item.id)
      throw Error("Use canonical locale IDs");
    for (const key of [item.prefix, ...(item.aliases ?? [])]) {
      if (prefixes.has(key) || (input && !/^[a-z0-9-]+$/.test(key)))
        throw Error("Invalid or duplicate locale prefix");
      prefixes.set(key, item);
    }
  }
  const byId = (id: string) => locales.find((l) => l.id === id);
  if (
    !byId(defaultLocale) ||
    new Set(locales.map((l) => l.id)).size !== locales.length
  )
    throw Error("Invalid default or duplicate locale");
  function href(locale: string, slug = "") {
    const item = byId(locale);
    if (!item) throw Error("Unsupported locale");
    const first = slug.split("/")[0];
    const explicit =
      locale !== defaultLocale ||
      prefixes.has(first.toLowerCase()) ||
      ["api", "_next"].includes(first);
    const path = slug.split("/").map(encodeURIComponent);
    return `/${[explicit ? item.prefix : "", ...path].filter(Boolean).join("/")}`;
  }
  return {
    defaultLocale,
    locales,
    byId,
    href,
    enabled: !!input,
    resolve: (prefix: string) => prefixes.get(prefix.toLowerCase()),
  };
}
export function direction(locale: string) {
  const script = new Intl.Locale(locale).maximize().script;
  return ["Arab", "Hebr", "Thaa", "Syrc", "Nkoo", "Adlm"].includes(script ?? "")
    ? "rtl"
    : "ltr";
}
export function mergeMessages(
  base: Record<string, string>,
  local: Record<string, string>,
) {
  return { ...base, ...local };
}
