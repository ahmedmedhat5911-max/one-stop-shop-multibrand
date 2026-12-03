import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

/**
 * Image with graceful degradation: shows a shimmer while loading,
 * and falls back to a secondary URL if the primary fails.
 */
export default function SmartImage({ src, alt, className, fallbackSrc }: SmartImageProps) {
  const [current, setCurrent] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && <div className="absolute inset-0 animate-pulse bg-burgundy-100" />}
      {!failed ? (
        <img
          src={current}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (fallbackSrc && current !== fallbackSrc) {
              setCurrent(fallbackSrc);
            } else {
              setFailed(true);
            }
          }}
          className={`${className ?? ''} h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <div className="pattern-bg absolute inset-0 flex items-center justify-center bg-gradient-to-br from-burgundy-700 to-burgundy-950">
          <span className="text-xs font-bold tracking-widest text-gold-300">ONE STOP SHOP</span>
        </div>
      )}
    </div>
  );
}
