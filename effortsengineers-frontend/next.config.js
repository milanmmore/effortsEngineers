/** @type {import('next').NextConfig} */
const configuredSite = process.env.BASE_URL || "https://dev.effortsengineers.in";
const siteHostname = (() => {
  try {
    return new URL(
      /^https?:\/\//i.test(configuredSite) ? configuredSite : `https://${configuredSite}`
    ).hostname;
  } catch {
    return "dev.effortsengineers.in";
  }
})();
const isIndexingEnabled =
  process.env.ALLOW_INDEXING === "true" &&
  (siteHostname !== "dev.effortsengineers.in" ||
    process.env.ALLOW_DEV_INDEXING === "true");

const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return isIndexingEnabled
      ? []
      : [
          {
            source: '/:path*',
            headers: [
              {
                key: 'X-Robots-Tag',
                value: 'noindex, nofollow',
              },
            ],
          },
        ];
  },
  devIndicators: {
    buildActivity: false,
    appIsrStatus: false,
  },
};

module.exports = nextConfig;
