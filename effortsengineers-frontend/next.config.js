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

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: wss:; frame-src 'self' https:; media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    const publicDocumentCacheControl = {
      key: "Cache-Control",
      value: "public, max-age=0, must-revalidate",
    };
    const publicPageSource = "/((?!api|_next|admin|client|auth|llms\\.txt|robots\\.txt|sitemap\\.xml).*)";

    return [
      {
        source: "/:path*",
        headers: [
          ...securityHeaders,
          ...(isIndexingEnabled
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      {
        source: publicPageSource,
        has: [{ type: "header", key: "accept", value: ".*text/html.*" }],
        headers: [publicDocumentCacheControl],
      },
      {
        source: publicPageSource,
        has: [{ type: "header", key: "rsc", value: "1" }],
        headers: [publicDocumentCacheControl],
      },
    ];
  },
  devIndicators: {
    buildActivity: false,
    appIsrStatus: false,
  },
};

module.exports = nextConfig;
