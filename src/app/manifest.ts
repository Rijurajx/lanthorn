import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lanthorn",
    short_name: "Lanthorn",
    description: "An archive kept by lamplight. Read Wikipedia as a place, not a page.",
    start_url: "/",
    display: "standalone",
    background_color: "#0C1118",
    theme_color: "#0C1118",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
