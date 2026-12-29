import { PanelImage } from "@/components/ui/panel-image";
import type { GalleryEntry } from "./gallery-entry";

type GalleryCoverProps = {
  entry: GalleryEntry;
  sizes: string;
  className?: string;
};

export function GalleryCover({ entry, sizes, className }: GalleryCoverProps) {
  const [cover] = entry.photos;

  return <PanelImage photo={cover} sizes={sizes} className={className} />;
}
