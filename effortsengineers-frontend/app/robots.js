import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";

export const dynamic = "force-static";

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

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/client",
        "/client/",
        "/auth",
        "/auth/",
        "/api",
        "/api/",
      ],
    },
    sitemap: new URL("/sitemap.xml", SITE_ORIGIN).toString(),
  };
}