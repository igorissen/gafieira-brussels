import {
  image,
  variantsOf,
  type ImageKey,
  type MediaVariant,
} from "../lib/media";

interface ResponsiveImageProps {
  /** Manifest key, e.g. "hero/floor" — a typo is a tsc error. */
  readonly image: ImageKey;
  readonly alt: string;
  /** The `sizes` attribute for the placement, e.g. "100vw". */
  readonly sizes: string;
  readonly loading?: "eager" | "lazy";
  readonly fetchPriority?: "high" | "low" | "auto";
  readonly className?: string;
}

/**
 * A hand-rolled <picture> over the build-time media pipeline: AVIF then WebP
 * sources, a JPEG <img> fallback, explicit srcset/sizes, intrinsic dimensions
 * and the manifest LQIP as a background. next/image is deliberately not used:
 * with `output: 'export'` + `unoptimized` it drops srcset and sizes entirely.
 */
export function ResponsiveImage({
  image: key,
  alt,
  sizes,
  loading = "lazy",
  fetchPriority,
  className,
}: ResponsiveImageProps) {
  const entry = image(key);
  const srcset = (format: MediaVariant["format"]) =>
    variantsOf(entry, format)
      .map((variant) => `${variant.path} ${variant.width}w`)
      .join(", ");
  // Variants are stored in ascending width order: the first JPEG is the
  // smallest, which is the <img src> fallback.
  const fallback = variantsOf(entry, "jpg")[0];

  return (
    <picture>
      <source type="image/avif" srcSet={srcset("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcset("webp")} sizes={sizes} />
      <img
        className={className}
        src={fallback.path}
        srcSet={srcset("jpg")}
        sizes={sizes}
        width={entry.width}
        height={entry.height}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        style={{
          backgroundImage: `url("${entry.lqip}")`,
          backgroundSize: "cover",
        }}
      />
    </picture>
  );
}
