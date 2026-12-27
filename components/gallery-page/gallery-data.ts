import { toCategory, usedCategories } from "@/lib/panel/categories";
import { fetchRealisations } from "@/lib/panel/fetch";
import { toSitePhoto } from "@/lib/panel/photo";
import type { PanelRealisation } from "@/lib/panel/types";
import type { GalleryData, GalleryEntry, GalleryTileSize } from "./gallery-entry";

const TILE_SIZE_PATTERN: GalleryTileSize[] = ["big", "tall", "regular", "regular", "tall", "wide", "regular", "wide", "regular"];

function toGalleryEntry(realisation: PanelRealisation, index: number): GalleryEntry {
  const category = toCategory(realisation.infos?.categorie ?? "");

  return {
    id: String(realisation.id),
    title: realisation.titre,
    categoryId: category.id,
    categoryLabel: category.label,
    size: TILE_SIZE_PATTERN[index % TILE_SIZE_PATTERN.length],
    photos: (realisation.photos ?? []).map((photo) => toSitePhoto(photo, realisation.titre)),
  };
}

export async function getGalleryData(): Promise<GalleryData> {
  const entries = (await fetchRealisations()).map(toGalleryEntry);
  return { categories: usedCategories(entries.map((entry) => entry.categoryLabel)), entries };
}
