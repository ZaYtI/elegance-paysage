import type { SitePhoto } from "@/lib/panel-photo";

export type GalleryTileSize = "regular" | "wide" | "tall" | "big";

export type GalleryPhoto = SitePhoto;

export type GalleryCategory = {
  id: string;
  label: string;
};

export type GalleryEntry = {
  id: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  size: GalleryTileSize;
  photos: GalleryPhoto[];
};

export type GalleryData = {
  categories: GalleryCategory[];
  entries: GalleryEntry[];
};

export const ALL_CATEGORIES = "all";
