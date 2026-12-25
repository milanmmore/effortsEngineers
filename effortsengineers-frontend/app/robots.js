import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";

export const dynamic = "force-dynamic";

export default function robots() {
  if (!IS_INDEXING_ENABLED) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  const disallow = [
    "/admin",
    "/admin/",
    "/client",
    "/client/",
    "/auth",
    "/auth/",
    "/api",
    "/api/",
    "/dev",
    "/dev/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
          "CCBot",
        ],
        allow: "/",
        disallow,
      },
    ],
    sitemap: new URL("/sitemap.xml", SITE_ORIGIN).toString(),
  };
}