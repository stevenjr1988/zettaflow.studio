import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import project from "../../project.json" with { type: "json" };

const config: NextConfig = {
	// Resolve the CMS title before committing the destination page.
	htmlLimitedBots: /.*/,
	// Bare paths are rewritten by the locale proxy. Guessing the first slug is
	// a locale can cause a second Flight request to correct the route tree.
	experimental: { optimisticRouting: false },
	// Workspace packages ship TypeScript source.
	transpilePackages: [
		"@zfs/http-cache",
		"@zfs/seo",
		"@zfs/ui",
		"@zfs/contract",
		"@zfs/i18n",
		"@zfs/i18n-next",
		"@zfs/i18n-react",
		"@project/cms",
		"@project/api-client",
		"@project/i18n-next",
		"@project/contract",
		"@project/gmsi",
		"@project/i18n",
	],
	// Next blocks dev assets for unknown hosts; this is the name Caddy forwards.
	allowedDevOrigins: [project.devDomain, "192.168.*.*"],
};

export default createNextIntlPlugin()(config);
