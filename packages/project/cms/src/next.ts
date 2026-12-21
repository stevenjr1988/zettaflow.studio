import "server-only";
import type { Locales } from "@zfs/i18n";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Cms } from "./index";
export type CmsParams = Promise<{ locale: string; slug: string[] }>;
export const createPageResolver = (
	cms: Pick<Cms, "resolvePage">,
	routing: Locales,
) => {
	// Share one lookup per page across layout, metadata and rendering.
	const lookup = cache(cms.resolvePage);
	return async (params: CmsParams | Awaited<CmsParams>) => {
		const { locale, slug } = await params;
		const language = routing.find(locale);
		if (!language) {
			notFound();
		}
		return lookup(`/${slug.join("/")}`, language.id);
	};
};
