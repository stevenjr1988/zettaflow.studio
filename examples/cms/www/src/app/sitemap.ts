import { getPublishedPages, homeLocales, sitemapEntries } from "@/site";
export const dynamic = "force-dynamic";
const sitemap = async () => {
  const groups = await getPublishedPages();
  return [
    homeLocales,
    ...groups.map((group) => {
      return group.filter((version) => {
        return version.slug !== "home";
      });
    }),
  ].flatMap(sitemapEntries);
};
export default sitemap;
