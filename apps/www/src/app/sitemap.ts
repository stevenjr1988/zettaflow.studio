import type { MetadataRoute } from "next";
import { getPublishedPages, homeLocales, sitemapEntries } from "@/site";

export const dynamic = "force-dynamic";
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
	const pages = await getPublishedPages();
	return [{ path: "/", availableLocales: homeLocales }, ...pages].flatMap(
		sitemapEntries,
	);
};
export default sitemap;
