import { sitemapUrl } from "@/site";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/_api_/", "/api/"] },
    sitemap: sitemapUrl,
  };
}
