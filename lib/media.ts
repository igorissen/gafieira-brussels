import manifest from "../media/manifest.json";

/** One encoded variant of an image, as emitted by scripts/media.mjs. */
export interface MediaVariant {
  readonly format: "avif" | "webp" | "jpg";
  readonly width: number;
  readonly height: number;
  readonly path: string;
  readonly bytes: number;
}

/** A manifest image entry: intrinsic (post-crop) dims, LQIP and variants. */
export interface ManifestImage {
  readonly width: number;
  readonly height: number;
  readonly lqip: string;
  readonly variants: readonly MediaVariant[];
}

/**
 * Literal union of every image key in the committed manifest
 * ("hero/floor", "action/couple", …). A typo in a key is a tsc error.
 */
export type ImageKey = keyof typeof manifest.images;

/** Looks up a manifest image entry by its `"<class>/<slug>"` key. */
export function image(key: ImageKey): ManifestImage {
  return manifest.images[key] as ManifestImage;
}

/** The variants of one format, in ascending emitted-width order. */
export function variantsOf(
  entry: ManifestImage,
  format: MediaVariant["format"],
): MediaVariant[] {
  return entry.variants.filter((variant) => variant.format === format);
}

/** Top-level manifest entries for the video (with poster) and the OG image. */
export const video = manifest.video;
export const og = manifest.og;

/**
 * The MP4's intrinsic dimensions (720×1280, #8). sharp cannot probe video
 * and ffprobe is not part of the build (#17), so the dims are committed
 * here as data; the poster entry carries the same 720×1280 frame. The
 * video island (#20) puts them on the <video> element.
 */
export const videoDimensions = { width: 720, height: 1280 } as const;
