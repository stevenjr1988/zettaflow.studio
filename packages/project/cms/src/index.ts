import {
	NavigationSchema,
	PageContentSchema,
	PageErrorSchema,
	PublishedPagesSchema,
} from "@project/contract";
import { cacheBudget, createPublicJsonFetcher } from "@zfs/http-cache";
export const createCms = (
	baseUrl: string | URL,
	{
		budget = cacheBudget(),
		request = fetch,
	}: { budget?: number; request?: typeof fetch } = {},
) => {
	const base = new URL(baseUrl);
	if (!base.pathname.endsWith("/")) {
		base.pathname += "/";
	}
	const fetchPublicCms = createPublicJsonFetcher(budget, request);
	const getNavigation = async (locale: string) => {
		const url = new URL("navigation", base);
		url.searchParams.set("locale", locale);
		const result = await fetchPublicCms(url, NavigationSchema);
		if (!result.ok) {
			throw new Error(`CMS navigation response ${result.response.status}`);
		}
		return result.data;
	};

	const resolvePage = async (path: string, locale: string) => {
		const url = new URL("pages/resolve", base);
		url.searchParams.set("path", path);
		url.searchParams.set("locale", locale);
		const result = await fetchPublicCms(url, PageContentSchema);
		if (result.ok) {
			return result.data;
		}
		const { response } = result;
		if (response.status === 404) {
			return PageErrorSchema.parse(await response.json());
		}
		throw new Error(`CMS response ${response.status}`);
	};
	const getPublishedPages = async () => {
		const result = await fetchPublicCms(
			new URL("pages/published", base),
			PublishedPagesSchema,
		);
		if (!result.ok) {
			throw new Error(`CMS sitemap response ${result.response.status}`);
		}
		return result.data;
	};
	return { getNavigation, resolvePage, getPublishedPages };
};
export type Cms = ReturnType<typeof createCms>;
