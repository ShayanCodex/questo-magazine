import { useState, useMemo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import type { EBook } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { LazyImage } from './LazyImage';
import { cn } from '../lib/utils';

export interface BookSpreadShowcaseProps {
  ebooks: EBook[];
}

export function BookSpreadShowcase({ ebooks }: BookSpreadShowcaseProps) {
  const { localePath } = useLanguage();
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipping, setFlipping] = useState<'next' | 'prev' | null>(null);

  const pages = useMemo(() => {
    const withCovers = ebooks.filter((b) => Boolean(b.coverUrl));
    const pool = withCovers.length >= 4 ? withCovers : ebooks;
    return pool.slice(0, 12);
  }, [ebooks]);

  const totalSpreads = Math.max(1, Math.floor(pages.length / 2));
  const safeSpread = Math.min(spreadIndex, totalSpreads - 1);
  const leftPage = pages[safeSpread * 2];
  const rightPage = pages[safeSpread * 2 + 1] || pages[0];

  const turnPage = useCallback(
    (dir: 'next' | 'prev') => {
      if (flipping || totalSpreads <= 1) return;
      setFlipping(dir);
      window.setTimeout(() => {
        setSpreadIndex((prev) =>
          dir === 'next' ? (prev + 1) % totalSpreads : (prev - 1 + totalSpreads) % totalSpreads
        );
        setFlipping(null);
      }, 280);
    },
    [flipping, totalSpreads]
  );

  // Gentle auto-advance every 8s when idle
  useEffect(() => {
    if (totalSpreads <= 1) return;
    const id = window.setInterval(() => {
      turnPage('next');
    }, 8000);
    return () => window.clearInterval(id);
  }, [turnPage, totalSpreads]);

  if (!leftPage) return null;

  const renderPage = (book: EBook, pageNum: number, side: 'left' | 'right') => (
    <div
      onClick={() => turnPage(side === 'right' ? 'next' : 'prev')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          turnPage(side === 'right' ? 'next' : 'prev');
        }
      }}
      aria-label={side === 'right' ? `Next spread: ${book.title}` : `Previous spread: ${book.title}`}
      className={cn(
        'relative h-[260px] sm:h-[340px] lg:h-[400px] overflow-hidden cursor-pointer select-none group bg-neutral-950',
        side === 'left' ? 'border-b sm:border-b-0 sm:border-e border-black/30' : ''
      )}
    >
      {book.coverUrl && (
        <LazyImage
          src={book.coverUrl}
          alt={book.title}
          priority
          targetWidth={640}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
        />
      )}

      {/* Atmospheric top-to-bottom readability gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/25 to-black/60 pointer-events-none" />

      {/* Center Spine Shadow */}
      <div
        className={cn(
          'hidden sm:block absolute inset-y-0 w-10 pointer-events-none z-10',
          side === 'left'
            ? 'end-0 bg-gradient-to-l from-black/45 to-transparent'
            : 'start-0 bg-gradient-to-r from-black/45 to-transparent'
        )}
      />

      {/* Editorial Page Content */}
      <div className="absolute inset-x-0 top-0 p-5 sm:p-7 lg:p-8 z-20 space-y-2 text-white">
        <span className="font-mono text-[10px] sm:text-[11px] tracking-widest text-white/75 block">
          {String(pageNum).padStart(2, '0')}
        </span>
        <h3 className="font-serif font-bold text-xl sm:text-2xl lg:text-3xl tracking-tight leading-tight text-white drop-shadow-sm line-clamp-2">
          {book.title}
        </h3>
        <p className="font-serif text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-2 max-w-md drop-shadow-xs">
          {book.curatedContext || book.author}
        </p>
      </div>

      {/* Subtle Bottom Action */}
      <div className="absolute bottom-4 start-5 sm:start-7 end-5 sm:end-7 z-20 flex items-center justify-between text-[11px] font-sans text-white/80">
        <span className="truncate uppercase tracking-wider font-medium">{book.author}</span>
        <Link
          to={localePath(`/ebooks/${book.slug}`)}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 hover:bg-white hover:text-black border border-white/25 text-white text-[10px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open</span>
          <ArrowRightIcon className="h-3 w-3 rtl:rotate-180" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {/* 3D Book Spread Container */}
      <div className="[perspective:1800px]">
        <div
          className={cn(
            'grid grid-cols-1 sm:grid-cols-2 rounded-2xl overflow-hidden border border-editorial-border shadow-xl transition-all duration-300 ease-out [transform-style:preserve-3d]',
            flipping === 'next' && 'sm:[transform:rotateY(-8deg)_scale(0.99)] opacity-80',
            flipping === 'prev' && 'sm:[transform:rotateY(8deg)_scale(0.99)] opacity-80'
          )}
        >
          {renderPage(leftPage, safeSpread * 2 + 1, 'left')}
          {rightPage && renderPage(rightPage, safeSpread * 2 + 2, 'right')}
        </div>
      </div>

      {/* Compact Spread Controls */}
      {totalSpreads > 1 && (
        <div className="flex items-center justify-between text-xs font-mono text-editorial-muted px-1">
          <span>
            Spread {String(safeSpread + 1).padStart(2, '0')} / {String(totalSpreads).padStart(2, '0')} • Click page to turn
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => turnPage('prev')}
              className="p-1.5 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text text-editorial-text transition-colors cursor-pointer"
              aria-label="Previous spread"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => turnPage('next')}
              className="p-1.5 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text text-editorial-text transition-colors cursor-pointer"
              aria-label="Next spread"
            >
              <ChevronRightIcon className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
