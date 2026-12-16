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

export const getNavigation = async (locale: string) => {
	const url = new URL("/www/v1/navigation", API_URL);
	url.searchParams.set("locale", locale);
	const response = await fetch(url, { cache: "no-store" });
	if (!response.ok) {
		throw new Error(`CMS navigation response ${response.status}`);
	}
	return NavigationSchema.parse(await response.json());
};

// Layout, metadata and page share one lookup per server render.
const lookup = cache(async (path: string, locale: string) => {
	const url = new URL("/www/v1/pages/resolve", API_URL);
	url.searchParams.set("path", path);
	url.searchParams.set("locale", locale);
	const res = await fetch(url, { cache: "no-store" });
	if (res.status === 404) {
		return PageErrorSchema.parse(await res.json());
	}
	if (!res.ok) {
		throw new Error(`CMS response ${res.status}`);
	}
	return PageContentSchema.parse(await res.json());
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
