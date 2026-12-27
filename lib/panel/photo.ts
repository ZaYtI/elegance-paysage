import type { PanelPhoto } from "./types";

export type SitePhoto = {
  id: string;
  alt: string;
  src: string;
  srcSet: string;
  thumbnailSrc: string;
};

/** The panel already stores every photo in several widths: the browser picks one, nothing is resized here. */
export function toSitePhoto(photo: PanelPhoto, fallbackAlt: string): SitePhoto {
  const { miniature, carte, grande, pleine } = photo.sizes ?? {};
  const original = photo.url ?? "";
  const candidates = [miniature, carte, grande, pleine, photo].filter((size) => size?.url && size.width);

  return {
    id: String(photo.id),
    alt: photo.alt || fallbackAlt,
    src: grande?.url ?? original,
    srcSet: candidates.map((size) => `${size?.url} ${size?.width}w`).join(", "),
    thumbnailSrc: miniature?.url ?? original,
  };
}
