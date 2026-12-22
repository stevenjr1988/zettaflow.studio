import "server-only";
import { createCms } from "@cms-example/model/client";
import { languages } from "@cms-example/model/languages";
import { type CmsParams, createPageResolver } from "@cms-example/model/next";
import { API_URL } from "@zfs/api-client/server";
import { cacheBudget } from "@zfs/http-cache";
import { createSeo } from "@zfs/seo";

const cms = createCms(new URL("/www/v1/", API_URL), {
  budget: cacheBudget(process.env.CMS_CACHE_MAX_MB),
});
export const { getNavigation, getPublishedPages } = cms;
export type PageProps = { params: CmsParams };
export const resolvePage = createPageResolver(cms, languages);
export const { homeLocales, pageMetadata, sitemapEntries, sitemapUrl } =
  createSeo(process.env.CMS_ORIGIN ?? "http://127.0.0.1:3004", languages);
