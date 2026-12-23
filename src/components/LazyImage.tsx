import { useState, type ImgHTMLAttributes } from 'react';
import placeholder from '../assets/placeholder.svg';

// Accepts every normal <img> attribute, plus a wrapper class and a nullable src.
interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}

function LazyImageInner({ src, alt, className = '', imgClassName = '', srcSet, sizes, ...rest }: LazyImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const finalSrc = !src || failed ? placeholder : src;

  return (
    <div className={`relative overflow-hidden bg-surface-card ${className}`}>
      {!loaded && <div className="skeleton absolute inset-0 rounded-none" aria-hidden="true" />}
      <img
        // Drop the srcset when showing the placeholder, or it would override it.
        srcSet={finalSrc === src ? srcSet : undefined}
        sizes={sizes}
        src={finalSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
        {...rest}
      />
    </div>
  );
}

// Re-mount when the source changes so the loaded/failed state always starts fresh.
export default function LazyImage(props: LazyImageProps) {
  return <LazyImageInner key={props.src || 'no-image'} {...props} />;
}
