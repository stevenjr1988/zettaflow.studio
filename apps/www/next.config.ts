import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import project from "../../project.json" with { type: "json" };

const config: NextConfig = {
	// Workspace packages ship TypeScript source.
	transpilePackages: [
		"@project/contract",
		"@project/gmsi",
		"@zfs/contract",
		"@project/i18n",
		"@zfs/i18n",
		"@zfs/i18n-next",
		"@zfs/i18n-react",
	],
	// Next blocks dev assets for unknown hosts; this is the name Caddy forwards.
	allowedDevOrigins: [project.devDomain, "192.168.*.*"],
};

export default createNextIntlPlugin()(config);
