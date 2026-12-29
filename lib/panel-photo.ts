import { image } from "@olkostudio/panel";
import type { PanelPhoto } from "@olkostudio/panel";

export type SitePhoto = {
  id: string;
  alt: string;
  src: string;
  srcSet: string;
  thumbnailSrc: string;
};

/** The panel already stores every photo in several widths: the browser picks one, nothing is resized here. */
export function toSitePhoto(photo: PanelPhoto, fallbackAlt: string): SitePhoto {
  const attributes = image(photo, { alt: fallbackAlt });

  return {
    id: String(photo.id),
    alt: attributes?.alt ?? fallbackAlt,
    src: attributes?.src ?? "",
    srcSet: attributes?.srcset ?? "",
    thumbnailSrc: photo.sizes?.thumbnail?.url ?? photo.url ?? "",
  };
}
