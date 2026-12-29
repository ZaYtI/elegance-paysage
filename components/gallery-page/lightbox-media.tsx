import { PanelImage } from "@/components/ui/panel-image";
import type { GalleryEntry } from "./gallery-entry";

const LIGHTBOX_IMAGE_SIZES = "100vw";

type LightboxMediaProps = {
  entry: GalleryEntry;
  photoIndex: number;
};

export function LightboxMedia({ entry, photoIndex }: LightboxMediaProps) {
  const photo = entry.photos[photoIndex];

  return (
    <div className="relative h-full w-full">
      <PanelImage photo={photo} sizes={LIGHTBOX_IMAGE_SIZES} className="object-contain" />
    </div>
  );
}
