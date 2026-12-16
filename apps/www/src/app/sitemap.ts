import { PublishedPagesSchema } from "@project/contract";
import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/api";
import { homeLocales, pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
	const response = await fetch(new URL("/www/v1/pages/published", API_URL), {
		cache: "no-store",
	});
	if (!response.ok) {
		throw new Error(`CMS sitemap response ${response.status}`);
	}
	const pages = PublishedPagesSchema.parse(await response.json());
	return [{ path: "/", availableLocales: homeLocales }, ...pages].flatMap(
		({ path, availableLocales }) => {
			const { versions, languages } = pageAlternates(path, availableLocales);
			return versions.map(({ url }) => ({ url, alternates: { languages } }));
		},
	);
};
export default sitemap;
