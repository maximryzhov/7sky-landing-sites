type ImageMatrix = [[number, number, number], [number, number, number]];

type Props = {
  src: string;
  transform: ImageMatrix;
  alt?: string;
  className?: string;
  loading?: "eager" | "lazy";
};

/**
 * Reproduces Figma's image fill crop: imageTransform maps the shape's normalized
 * coordinates into the image's normalized coordinates, so the visible image is
 * 1 / scale times larger than its box and offset by -offset / scale.
 */
export function CroppedImage({ src, transform, alt = "", className, loading = "lazy" }: Props) {
  const [[sx, , tx], [, sy, ty]] = transform;

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      style={{
        width: `${100 / sx}%`,
        height: `${100 / sy}%`,
        left: `${(-tx / sx) * 100}%`,
        top: `${(-ty / sy) * 100}%`,
      }}
    />
  );
}
