interface ResponsivePictureProps {
  base: string;
  alt: string;
  widths: readonly number[];
  sizes: string;
  /** Intrinsic dimensions of the largest asset; preserve these to prevent CLS. */
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}

function srcSet(base: string, widths: readonly number[], extension: string) {
  return widths.map((width) => `${base}-${width}.${extension} ${width}w`).join(', ');
}

/**
 * The browser only downloads one candidate from each <picture> element.
 * AVIF is preferred, WebP is the middle fallback and JPEG covers older engines.
 */
export function ResponsivePicture({
  base,
  alt,
  widths,
  sizes,
  width,
  height,
  priority = false,
  className = '',
}: ResponsivePictureProps) {
  const fallbackWidth = widths[widths.length - 1] ?? 800;

  return (
    <picture className={`media-picture ${className}`.trim()}>
      <source type="image/avif" srcSet={srcSet(base, widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(base, widths, 'webp')} sizes={sizes} />
      <img
        src={`${base}-${fallbackWidth}.jpg`}
        srcSet={srcSet(base, widths, 'jpg')}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}
