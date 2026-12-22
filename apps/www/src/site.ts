import "server-only";
import { languages } from "@project/i18n";
import { createSeo } from "@zfs/seo";
import project from "../../../project.json";
export const { homeLocales, pageMetadata, sitemapEntries, sitemapUrl } =
  createSeo(`https://${project.prodDomain}`, languages);
