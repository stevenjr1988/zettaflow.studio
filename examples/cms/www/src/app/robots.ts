import { sitemapUrl } from "@/site";

const robots = () => {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/_api_/", "/api/", "/dashboard/"],
    },
    sitemap: sitemapUrl,
  };
};
export default robots;
