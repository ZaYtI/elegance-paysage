import { panel } from "@/lib/panel";
import { type SitePhoto, toSitePhoto } from "@/lib/panel-photo";

const PREVIEW_COUNT = 3;

export type GalleryPreviewPhoto = SitePhoto & {
  title: string;
  subtitle: string;
};

/** The latest projects ticked "Mettre en avant" in the panel, each with its cover photo. */
export async function getGalleryPreviewPhotos(): Promise<GalleryPreviewPhoto[]> {
  const highlighted = await panel.projects.list({ featured: true, limit: PREVIEW_COUNT });

  return highlighted.flatMap(({ id, details, photos, title }) =>
    photos.slice(0, 1).map((cover) => ({
      ...toSitePhoto(cover, title),
      id: String(id),
      title,
      subtitle: details?.categorie ?? "",
    })),
  );
}
