import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";

export const dynamic = "force-static";

export default function robots() {
  return {
    rules: IS_INDEXING_ENABLED
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/admin/", "/client", "/client/", "/auth", "/auth/", "/api", "/api/"],
        }
      : [
          {
            userAgent: "Claude-User",
            allow: "/",
            disallow: ["/admin", "/client", "/auth", "/api"],
          },
          { userAgent: "*", disallow: "/" },
        ],
    ...(IS_INDEXING_ENABLED && {
      sitemap: new URL("/sitemap.xml", SITE_ORIGIN).toString(),
    }),
  };
}