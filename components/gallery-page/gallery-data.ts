import type { Project } from "@olkostudio/panel";
import { toCategory, usedCategories } from "@/lib/panel/categories";
import { toSitePhoto } from "@/lib/panel-photo";
import { panel } from "@/lib/panel";
import type { GalleryData, GalleryEntry, GalleryTileSize } from "./gallery-entry";

const TILE_SIZE_PATTERN: GalleryTileSize[] = ["big", "tall", "regular", "regular", "tall", "wide", "regular", "wide", "regular"];

function toGalleryEntry(project: Project<{ categorie?: string }>, index: number): GalleryEntry {
  const category = toCategory(project.details?.categorie ?? "");

  return {
    id: String(project.id),
    title: project.title,
    categoryId: category.id,
    categoryLabel: category.label,
    size: TILE_SIZE_PATTERN[index % TILE_SIZE_PATTERN.length],
    photos: project.photos.map((photo) => toSitePhoto(photo, project.title)),
  };
}

export async function getGalleryData(): Promise<GalleryData> {
  const entries = (await panel.projects.list()).map(toGalleryEntry);
  return { categories: usedCategories(entries.map((entry) => entry.categoryLabel)), entries };
}
