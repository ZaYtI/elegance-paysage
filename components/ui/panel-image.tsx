import type { SitePhoto } from "@/lib/panel-photo";
import { cn } from "@/lib/utils";

type PanelImageProps = {
  photo: Pick<SitePhoto, "alt" | "src" | "srcSet">;
  sizes: string;
  className?: string;
};

/** Fills its container. Loaded straight from the panel, so it never goes through the image optimizer. */
export function PanelImage({ photo, sizes, className }: PanelImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the panel already serves resized WebP files
    <img
      src={photo.src}
      srcSet={photo.srcSet || undefined}
      sizes={sizes}
      alt={photo.alt}
      loading="lazy"
      decoding="async"
      className={cn("absolute inset-0 h-full w-full", className)}
    />
  );
}
