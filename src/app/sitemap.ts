import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://mend.app";

  return [
    {
      url:              `${base}`,
      lastModified:     new Date(),
      changeFrequency:  "monthly",
      priority:         1,
    },
    {
      url:              `${base}/forum`,
      lastModified:     new Date(),
      changeFrequency:  "hourly",
      priority:         0.9,
    },
    {
      url:              `${base}/resources`,
      lastModified:     new Date(),
      changeFrequency:  "weekly",
      priority:         0.7,
    },
  ];
}