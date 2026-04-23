import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mend — Mental Health Forum",
    short_name: "Mend",
    description: "A safe space to share, support, and heal — together.",
    start_url: "/forum",
    display: "standalone",
    background_color: "#0d0f0e",
    theme_color: "#0d0f0e",
    orientation: "portrait",
    // icons array is intentionally empty until you add real PNG assets to /public.
    // To add icons: place icon-192.png and icon-512.png in /public, then uncomment:
    // icons: [
    //   { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    //   { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    // ],
    icons: [],
  };
}