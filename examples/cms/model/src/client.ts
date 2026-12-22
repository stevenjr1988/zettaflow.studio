import "server-only";
import { createPublicJsonFetcher } from "@zfs/http-cache";
import {
  missingPage,
  navigation,
  publishedGroups,
  publishedPage,
} from "./index";
export const createCms = (base: URL, { budget }: { budget: number }) => {
  const read = createPublicJsonFetcher(budget);
  const getNavigation = async (locale: string) => {
    const url = new URL("navigation", base);
    url.searchParams.set("locale", locale);
    const result = await read(url, navigation);
    if (!result.ok) {
      throw Error(`Navigation returned ${result.response.status}`);
    }
    return result.data;
  };
  const getPublishedPages = async () => {
    const result = await read(
      new URL("pages/published", base),
      publishedGroups,
    );
    if (!result.ok) {
      throw Error(`Published pages returned ${result.response.status}`);
    }
    return result.data;
  };
  const resolvePage = async (locale: string, slug: string) => {
    const url = new URL("pages", base);
    url.search = new URLSearchParams({ locale, slug }).toString();
    const result = await read(url, publishedPage);
    if (result.ok) {
      return result.data;
    }
    if (result.response.status === 400) {
      return { code: "PAGE_NOT_FOUND" as const };
    }
    if (result.response.status === 404) {
      return missingPage.parse(await result.response.json());
    }
    throw Error(`Page service returned ${result.response.status}`);
  };
  return { getNavigation, getPublishedPages, resolvePage };
};
export type Cms = ReturnType<typeof createCms>;
