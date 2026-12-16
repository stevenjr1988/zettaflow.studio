import type { MetadataRoute } from "next";
import project from "../../../../project.json" with { type: "json" };

const robots = (): MetadataRoute.Robots => ({
	rules: { userAgent: "*", allow: "/", disallow: "/_api_/" },
	sitemap: `https://${project.prodDomain}/sitemap.xml`,
});
export default robots;
