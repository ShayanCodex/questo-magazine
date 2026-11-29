import { Link } from 'react-router-dom';
import type { ArticleData } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { getArticleCategory, getCategoryShortName } from '../lib/categories';
import { INITIAL_CRYPTO_ASSETS, INITIAL_GLOBAL_INDICES } from '../lib/markets';
import { AssetIcon } from './markets/AssetIcon';
import { cn } from '../lib/utils';

interface EditorialMarqueeProps {
  articles: ArticleData[];
  className?: string;
}

const REPORT_LINKS = [
  { label: 'UPDATED REPORT: Macro & Central Bank Outlook', to: '/categories/finance', tag: 'REPORT' },
  { label: 'Market Terminal & Live Charts', to: '/markets/terminal', tag: 'TERMINAL' },
  { label: 'Global Equity Screener', to: '/markets/screener', tag: 'SCREENER' },
  { label: 'Sector Heatmap Analysis', to: '/markets/heatmap', tag: 'HEATMAP' },
  { label: 'AI & Semiconductor Systems Brief', to: '/categories/technology', tag: 'ANALYSIS' },
  { label: 'Crypto & DeFi Protocol Research', to: '/categories/crypto', tag: 'RESEARCH' },
  { label: 'Public Domain Heritage E-Books', to: '/ebooks', tag: 'LIBRARY' },
  { label: 'Zero-Upload Browser Tools', to: '/tools', tag: 'TOOLS' },
];

export function EditorialMarquee({ articles, className }: EditorialMarqueeProps) {
  const { localePath, t, language } = useLanguage();
  const isRtl = language.dir === 'rtl';

  const tickerItems = articles.slice(0, 5).map((article) => {
    const { category } = getArticleCategory(article);
    return {
      slug: article.slug,
      title: article.title,
      author: article.author,
      categoryShort: getCategoryShortName(category.id, language.code),
    };
  });

  const marketTickers = [
    ...INITIAL_CRYPTO_ASSETS.slice(0, 4).map((c) => ({
      id: c.id,
      symbol: c.symbol,
      price: `$${c.priceUsd.toLocaleString()}`,
      change: c.change24h,
      kind: 'COIN',
    })),
    ...INITIAL_GLOBAL_INDICES.slice(0, 4).map((idx) => ({
      id: idx.id,
      symbol: idx.symbol,
      price: idx.price.toLocaleString(),
      change: idx.changePercent,
      kind: 'INDEX',
    })),
  ];

  const renderSequence = (keyPrefix: string) => (
    <div key={keyPrefix} className="flex items-center shrink-0">
      {/* Live Coins & Market Indices */}
      {marketTickers.map((m) => {
        const up = m.change >= 0;
        return (
          <span key={`${keyPrefix}-mkt-${m.id}`} className="inline-flex items-center">
            <span className="text-editorial-muted/30 px-3 select-none text-[10px]">✦</span>
            <Link
              to={localePath(`/markets/${m.id}`)}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-editorial-surface-subtle border border-editorial-border hover:border-editorial-text transition-colors text-[11px] font-sans"
            >
              <AssetIcon symbol={m.symbol} size="xs" />
              <span className="font-bold text-editorial-text">{m.symbol}</span>
              <span className="text-editorial-muted tabular-nums">{m.price}</span>
              <span
                className={cn(
                  'font-semibold tabular-nums',
                  up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                )}
              >
                {up ? '+' : ''}
                {m.change.toFixed(2)}%
              </span>
            </Link>
          </span>
        );
      })}

      {/* Updated Reports, Analysis & Market Tools */}
      {REPORT_LINKS.map((rep) => (
        <span key={`${keyPrefix}-rep-${rep.to}`} className="inline-flex items-center">
          <span className="text-editorial-muted/30 px-3 select-none text-[10px]">✦</span>
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-editorial-text text-editorial-bg me-2">
            {rep.tag}
          </span>
          <Link
            to={localePath(rep.to)}
            className="hover:text-accent hover:underline underline-offset-4 font-sans font-semibold text-xs tracking-tight text-editorial-text transition-colors"
          >
            {rep.label}
          </Link>
        </span>
      ))}

      {/* Latest Editorial Articles */}
      {tickerItems.map((item, idx) => (
        <span key={`${keyPrefix}-art-${item.slug}-${idx}`} className="inline-flex items-center">
          <span className="text-editorial-muted/30 px-3 select-none text-[10px]">✦</span>
          <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-editorial-surface-subtle border border-editorial-border text-editorial-muted me-2 shadow-2xs">
            {item.categoryShort}
          </span>
          <Link
            to={localePath(`/articles/${item.slug}`)}
            className="hover:text-accent hover:underline underline-offset-4 font-sans font-medium text-xs tracking-tight text-editorial-text transition-colors"
          >
            {item.title}
          </Link>
          <span className="text-editorial-muted text-[11px] font-serif ms-1.5 italic">
            {language.code === 'ur' ? `تحریر ${item.author}` : language.code === 'ar' ? `بقلم ${item.author}` : `${t.authorBy || 'by'} ${item.author}`}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        'relative bg-editorial-surface border-y border-editorial-border overflow-hidden flex items-center select-none group text-editorial-text shadow-2xs py-1.5',
        className
      )}
      role="region"
      aria-label="Live Markets & Editorial Dispatch Ticker"
    >
      {/* Live Ticker Badge */}
      <Link
        to={localePath('/markets')}
        className="relative z-20 shrink-0 flex items-center gap-2 ps-4 pe-3.5 py-1 bg-editorial-surface border-e border-editorial-border hover:text-accent transition-colors"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="font-sans font-bold text-[11px] uppercase tracking-wider text-editorial-text whitespace-nowrap">
          {t.newsTicker || 'Live Desk'}
        </span>
      </Link>

      {/* Edge Gradient Masks */}
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 start-[100px] w-8 z-10',
          isRtl
            ? 'bg-gradient-to-l from-editorial-surface to-transparent'
            : 'bg-gradient-to-r from-editorial-surface to-transparent'
        )}
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 end-0 w-12 z-10',
          isRtl
            ? 'bg-gradient-to-r from-editorial-surface to-transparent'
            : 'bg-gradient-to-l from-editorial-surface to-transparent'
        )}
      />

      {/* Infinite Scrolling Track (Pauses cleanly on hover for easy clicking) */}
      <div className="overflow-hidden w-full py-0.5">
        <div className="animate-marquee group-hover:[animation-play-state:paused] flex items-center whitespace-nowrap text-xs font-sans">
          {renderSequence('seq1')}
          {renderSequence('seq2')}
        </div>
      </div>
    </div>
  );
}
