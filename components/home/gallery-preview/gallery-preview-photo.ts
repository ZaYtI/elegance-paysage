import { fetchRealisations } from "@/lib/panel/fetch";
import { type SitePhoto, toSitePhoto } from "@/lib/panel/photo";

const PREVIEW_COUNT = 3;

export type GalleryPreviewPhoto = SitePhoto & {
  title: string;
  subtitle: string;
};

/** The latest projects ticked "Mettre en avant" in the panel, each with its cover photo. */
export async function getGalleryPreviewPhotos(): Promise<GalleryPreviewPhoto[]> {
  const highlighted = (await fetchRealisations()).filter((realisation) => realisation.enAvant);

  return highlighted.slice(0, PREVIEW_COUNT).flatMap(({ id, infos, photos, titre }) =>
    (photos ?? []).slice(0, 1).map((cover) => ({
      ...toSitePhoto(cover, titre),
      id: String(id),
      title: titre,
      subtitle: infos?.categorie ?? "",
    })),
  );
}
