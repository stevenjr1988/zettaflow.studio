export function createNextConfig(name, defaultSegment) {
  return {
    experimental: { globalNotFound: true },
    allowedDevOrigins: process.env.ZFS_DOMAIN
      ? [process.env.ZFS_DOMAIN, `hub.${process.env.ZFS_DOMAIN}`]
      : [],
    transpilePackages: ["@zfs/ui", "@zfs/api-client", "@zfs/contracts"],
    async rewrites() {
      return {
        beforeFiles: [
          {
            source: "/:path*",
            has: [{ type: "header", key: "x-zfs-unprefixed", value: "yes" }],
            destination: `/${defaultSegment}/:path*`,
          },
        ],
        afterFiles: [
          {
            source: `/api/${name}/:path*`,
            destination: `/_api_/${name}/:path*`,
          },
        ],
        fallback: [],
      };
    },
  };
}
