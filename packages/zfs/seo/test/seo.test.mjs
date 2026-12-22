import assert from "node:assert/strict";
import test from "node:test";
import { createSeo } from "../src/index.ts";

test("canonical URLs, localized slugs and fallback match sitemap entries", () => {
  const seo = createSeo("https://example.org", {
    locales: [{ id: "en" }, { id: "fr" }],
    defaultLocale: "en",
    href: (id, slug) => (id === "en" ? `/${slug}` : `/fr/${slug}`),
  });
  const pages = [
    { locale: "en", slug: "about/team" },
    { locale: "fr", slug: "equipe" },
  ];
  const { alternates } = seo.pageMetadata(pages[1], pages);
  assert.equal(alternates.canonical, "https://example.org/fr/equipe");
  assert.equal(
    alternates.languages["x-default"],
    "https://example.org/about/team",
  );
  assert.deepEqual(
    seo.sitemapEntries(pages)[0].alternates.languages,
    alternates.languages,
  );
  assert.equal(
    seo.sitemapEntries([pages[1]])[0].alternates.languages["x-default"],
    undefined,
  );
});
