import type { MetadataRoute } from "next";
import { siteInfo } from "@/lib/site-data";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteInfo.name} — Robillard & Prévost`,
    short_name: siteInfo.name,
    description:
      "Aménagement paysager, élagage, abattage et taille de haies dans le Pas-de-Calais.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f2",
    theme_color: "#faf8f2",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
