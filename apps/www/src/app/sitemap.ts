import { PublishedPagesSchema } from "@project/contract";
import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/api";
import { fetchPublicCms } from "@/lib/public-cms";
import { homeLocales, pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
	const result = await fetchPublicCms(
		new URL("/www/v1/pages/published", API_URL),
		PublishedPagesSchema,
	);
	if (!result.ok) {
		throw new Error(`CMS sitemap response ${result.response.status}`);
	}
	const pages = result.data;
	return [{ path: "/", availableLocales: homeLocales }, ...pages].flatMap(
		({ path, availableLocales }) => {
			const { versions, languages } = pageAlternates(path, availableLocales);
			return versions.map(({ url }) => ({ url, alternates: { languages } }));
		},
	);
};
export default sitemap;
