import "server-only";
import {
	NavigationSchema,
	PageContentSchema,
	PageErrorSchema,
} from "@project/contract";
import { routing } from "@project/i18n";
import { notFound } from "next/navigation";
import { cache } from "react";
import { API_URL } from "./api";
import { fetchPublicCms } from "./public-cms";

export const getNavigation = async (locale: string) => {
	const url = new URL("/www/v1/navigation", API_URL);
	url.searchParams.set("locale", locale);
	const result = await fetchPublicCms(url, NavigationSchema);
	if (!result.ok) {
		throw new Error(`CMS navigation response ${result.response.status}`);
	}
	return result.data;
};

// Layout, metadata and page share one lookup per server render.
const lookup = cache(async (path: string, locale: string) => {
	const url = new URL("/www/v1/pages/resolve", API_URL);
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
});

export type CmsParams = Promise<{ locale: string; slug: string[] }>;
export const resolvePage = async (params: CmsParams | Awaited<CmsParams>) => {
	const { locale, slug } = await params;
	const language = routing.find(locale);
	if (!language) {
		notFound();
	}
	return lookup(`/${slug.join("/")}`, language.id);
};
