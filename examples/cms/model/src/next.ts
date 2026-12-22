import "server-only";
import { cache } from "react";
import type { Cms } from "./client";
import type { languages } from "./languages";
export type CmsParams = Promise<{ locale: string; slug?: string[] }>;
export const createPageResolver = (cms: Cms, routing: typeof languages) => {
  const lookup = cache(cms.resolvePage);
  return async (params: CmsParams) => {
    const { locale, slug = [] } = await params;
    const id = routing.resolve(locale)?.id;
    const path = await Promise.resolve()
      .then(() => {
        return slug.map((segment) => {
          return decodeURIComponent(segment);
        });
      })
      .catch(() => {
        return null;
      });
    if (
      !id ||
      !path ||
      path.some((segment) => {
        return segment.includes("/");
      })
    ) {
      return { code: "PAGE_NOT_FOUND" as const };
    }
    return lookup(id, path.join("/") || "home");
  };
};
