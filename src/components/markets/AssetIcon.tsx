import { cn } from '../../lib/utils';

interface AssetIconProps {
  symbol: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-4 h-4 text-[8px]',
  sm: 'w-6 h-6 text-[9px]',
  md: 'w-8 h-8 text-[11px]',
  lg: 'w-11 h-11 text-sm',
};

const BRAND_COLORS: Record<string, { bg: string; fg: string }> = {
  BTC: { bg: '#F7931A', fg: '#FFFFFF' },
  ETH: { bg: '#627EEA', fg: '#FFFFFF' },
  SOL: { bg: '#9945FF', fg: '#FFFFFF' },
  BNB: { bg: '#F3BA2F', fg: '#111827' },
  XRP: { bg: '#23292F', fg: '#FFFFFF' },
  ADA: { bg: '#0033AD', fg: '#FFFFFF' },
  DOGE: { bg: '#C2A633', fg: '#FFFFFF' },
  AVAX: { bg: '#E84142', fg: '#FFFFFF' },
  DOT: { bg: '#E6007A', fg: '#FFFFFF' },
  LINK: { bg: '#2A5ADA', fg: '#FFFFFF' },
  TON: { bg: '#0098EA', fg: '#FFFFFF' },
  TRX: { bg: '#FF060A', fg: '#FFFFFF' },
  LTC: { bg: '#345D9D', fg: '#FFFFFF' },
  XAU: { bg: '#D4AF37', fg: '#111827' },
  GOLD: { bg: '#D4AF37', fg: '#111827' },
  XAG: { bg: '#94A3B8', fg: '#111827' },
  WTI: { bg: '#1E293B', fg: '#F8FAFC' },
  BRENT: { bg: '#0F172A', fg: '#F8FAFC' },
  SPX: { bg: '#0EA5E9', fg: '#FFFFFF' },
  NDX: { bg: '#2563EB', fg: '#FFFFFF' },
  DJI: { bg: '#1D4ED8', fg: '#FFFFFF' },
  FTSE: { bg: '#0F766E', fg: '#FFFFFF' },
  DAX: { bg: '#334155', fg: '#FFFFFF' },
  N225: { bg: '#DC2626', fg: '#FFFFFF' },
};

function renderVectorGlyph(sym: string, fg: string) {
  switch (sym) {
    case 'BTC':
      return (
        <path
          d="M14.8 11.4c.7-.5 1.1-1.2 1-2.1-.2-1.4-1.4-2-3.1-2.2V5.3h-1.2v1.8H10.5V5.3H9.3v1.8H7.2v1.2h.9c.5 0 .6.2.6.5v6.4c0 .3-.2.5-.5.5h-.9v1.2h2.1v1.8h1.2v-1.8h1v1.8h1.2v-1.8c2-.2 3.3-1 3.4-2.8.1-1.3-.5-2.1-1.4-2.7zm-4.3-3.1h1.3c1 0 1.7.4 1.7 1.2 0 .9-.7 1.3-1.7 1.3h-1.3V8.3zm1.6 7.3h-1.6v-2.8h1.6c1.2 0 1.9.4 1.9 1.4 0 .9-.7 1.4-1.9 1.4z"
          fill={fg}
        />
      );
    case 'ETH':
      return (
        <g fill={fg}>
          <path d="M12 4.2L7.3 12l4.7 2.8 4.7-2.8L12 4.2z" opacity="0.95" />
          <path d="M12 15.8L7.3 13l4.7 6.8 4.7-6.8-4.7 2.8z" opacity="0.8" />
        </g>
      );
    case 'SOL':
      return (
        <g fill={fg}>
          <path d="M7.2 7.5h8.6l1.3-1.6H8.5L7.2 7.5z" />
          <path d="M7.2 12.8h8.6l1.3-1.6H8.5l-1.3 1.6z" />
          <path d="M8.5 18.1h8.6l-1.3-1.6H7.2l1.3 1.6z" />
        </g>
      );
    case 'BNB':
      return (
        <g fill={fg}>
          <path d="M12 6.2l2.2 2.2-2.2 2.2-2.2-2.2L12 6.2z" />
          <path d="M7.8 10.4L10 12.6 7.8 14.8 5.6 12.6 7.8 10.4z" />
          <path d="M16.2 10.4l2.2 2.2-2.2 2.2-2.2-2.2 2.2-2.2z" />
          <path d="M12 13.4l2.2 2.2L12 17.8l-2.2-2.2L12 13.4z" />
        </g>
      );
    case 'XRP':
      return (
        <path
          d="M7 7.2h2.1l2.9 3.1 2.9-3.1H17l-4 4.2a1.4 1.4 0 01-2 0L7 7.2zm0 9.6h2.1l2.9-3.1 2.9 3.1H17l-4-4.2a1.4 1.4 0 00-2 0l-4 4.2z"
          fill={fg}
        />
      );
    case 'LINK':
      return (
        <path
          d="M12 5.2L6.5 8.4v6.4L12 18l5.5-3.2V8.4L12 5.2zm3.2 8.2L12 15.3l-3.2-1.9V9.8L12 7.9l3.2 1.9v3.6z"
          fill={fg}
        />
      );
    default:
      return (
        <text
          x="12"
          y="15.5"
          textAnchor="middle"
          fill={fg}
          fontSize={sym.length > 3 ? '6.5' : '8.5'}
          fontWeight="800"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {sym.slice(0, 4)}
        </text>
      );
  }
}

export function AssetIcon({ symbol, name, size = 'md', className }: AssetIconProps) {
  const clean = (symbol || 'AST').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const palette = BRAND_COLORS[clean] || { bg: '#334155', fg: '#F8FAFC' };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full shrink-0 shadow-2xs overflow-hidden',
        SIZE_MAP[size],
        className
      )}
      title={name || symbol}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <circle cx="12" cy="12" r="12" fill={palette.bg} />
        {renderVectorGlyph(clean, palette.fg)}
      </svg>
    </span>
  );
}
