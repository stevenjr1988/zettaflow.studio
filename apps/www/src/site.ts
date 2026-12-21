import "server-only";
import { API_URL } from "@project/api-client/server";
import { createCms } from "@project/cms";
import { createPageResolver } from "@project/cms/next";
import { routing } from "@project/i18n";
import { cacheBudget } from "@zfs/http-cache";
import { createSeo } from "@zfs/seo";
import project from "../../../project.json" with { type: "json" };

const cms = createCms(new URL("/www/v1/", API_URL), {
	budget: cacheBudget(process.env.CMS_CACHE_MAX_MB),
});
export const { getNavigation, getPublishedPages } = cms;
export const resolvePage = createPageResolver(cms, routing);
export const { homeLocales, pageMetadata, sitemapEntries } = createSeo(
	`https://${project.prodDomain}`,
	routing,
);