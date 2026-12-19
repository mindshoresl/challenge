import { type ComponentProps, useState } from 'react';

type SafeImageProps = ComponentProps<'img'> & { src: string; alt: string };

/** Shows a placeholder instead of the broken image icon. */
export function SafeImage({ src, alt, className = '', ...props }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-o-raised text-o-muted flex items-center justify-center p-2 text-center text-sm ${className}`}
      >
        Imagen no disponible
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
      decoding="async"
      {...props}
    />
  );
}
