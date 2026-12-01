import { useState, useRef, useEffect } from 'react';
import { cn } from '../lib/utils';
import { optimizeImageUrl } from '../lib/image';

export interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  aspectRatio?: string;
  priority?: boolean;
  targetWidth?: number;
}

export function LazyImage({
  src,
  alt,
  className,
  wrapperClassName,
  aspectRatio,
  priority = false,
  targetWidth,
  loading,
  onError,
  ...props
}: LazyImageProps) {
  const isEager = priority || loading === 'eager';
  const desiredWidth = targetWidth ?? (isEager ? 800 : 480);
  const optimizedSrc = optimizeImageUrl(src, desiredWidth);

  const [activeSrc, setActiveSrc] = useState(optimizedSrc);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(isEager);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const prevOptimizedSrcRef = useRef(optimizedSrc);

  useEffect(() => {
    if (prevOptimizedSrcRef.current === optimizedSrc) {
      if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
        setLoaded(true);
      }
      return;
    }
    prevOptimizedSrcRef.current = optimizedSrc;
    setActiveSrc(optimizedSrc);
    setLoaded(isEager);
    setError(false);
  }, [optimizedSrc, isEager]);

  useEffect(() => {
    if (!inView || !imgRef.current) return;
    if (imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [inView, activeSrc]);

  useEffect(() => {
    if (isEager) {
      setInView(true);
      return;
    }
    if (!wrapperRef.current) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '1000px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [isEager]);

  if (error) {
    return (
      <div
        ref={wrapperRef}
        className={cn(
          'w-full h-full bg-editorial-surface-subtle flex flex-col items-center justify-center text-editorial-muted p-4 relative overflow-hidden select-none',
          wrapperClassName
        )}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <svg className="w-8 h-8 opacity-40 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
        <span className="text-[10px] font-sans font-semibold tracking-widest uppercase opacity-50">Questo Monograph</span>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={cn('relative w-full h-full overflow-hidden bg-editorial-surface-subtle', wrapperClassName)}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {/* Lightweight spinner loader while downloading */}
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-editorial-surface-subtle/80 flex items-center justify-center z-10 pointer-events-none"
        >
          <span className="h-5 w-5 rounded-full border-2 border-editorial-border border-t-editorial-text animate-spin" />
        </div>
      )}

      {inView && (
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={isEager ? 'eager' : 'lazy'}
          decoding={isEager ? 'sync' : 'async'}
          fetchPriority={isEager ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={(e) => {
            if (activeSrc !== src) {
              setActiveSrc(src);
              return;
            }
            setError(true);
            if (onError) onError(e);
          }}
          className={cn(
            'w-full h-full object-cover transition-opacity duration-200 ease-out',
            loaded || isEager ? 'opacity-100' : 'opacity-0',
            className
          )}
          {...props}
        />
      )}
    </div>
  );
}
