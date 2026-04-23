import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow:    ["/", "/forum", "/resources"],
        disallow: [
          "/dashboard/",
          "/moderation/",
          "/api/",
          "/sign-in",
          "/sign-up",
        ],
      },
    ],
    sitemap: "https://mend.app/sitemap.xml",
  };
}