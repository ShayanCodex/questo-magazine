import type { ComponentType } from 'react';
import TokenBTC from '@web3icons/react/icons/tokens/TokenBTC';
import TokenETH from '@web3icons/react/icons/tokens/TokenETH';
import TokenSOL from '@web3icons/react/icons/tokens/TokenSOL';
import TokenBNB from '@web3icons/react/icons/tokens/TokenBNB';
import TokenXRP from '@web3icons/react/icons/tokens/TokenXRP';
import TokenDOGE from '@web3icons/react/icons/tokens/TokenDOGE';
import TokenADA from '@web3icons/react/icons/tokens/TokenADA';
import TokenAVAX from '@web3icons/react/icons/tokens/TokenAVAX';
import TokenDOT from '@web3icons/react/icons/tokens/TokenDOT';
import TokenLINK from '@web3icons/react/icons/tokens/TokenLINK';
import TokenTON from '@web3icons/react/icons/tokens/TokenTON';
import TokenTRX from '@web3icons/react/icons/tokens/TokenTRX';
import TokenLTC from '@web3icons/react/icons/tokens/TokenLTC';
import { cn } from '../../lib/utils';

interface AssetIconProps {
  symbol: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_PX = {
  xs: 16,
  sm: 24,
  md: 32,
  lg: 44,
};

const SIZE_MAP = {
  xs: 'w-4 h-4 text-[8px]',
  sm: 'w-6 h-6 text-[9px]',
  md: 'w-8 h-8 text-[11px]',
  lg: 'w-11 h-11 text-sm',
};

type Web3TokenIcon = ComponentType<{ size?: number | string; variant?: 'mono' | 'branded' | 'background'; className?: string }>;

const WEB3_TOKEN_ICONS: Record<string, Web3TokenIcon> = {
  BTC: TokenBTC,
  ETH: TokenETH,
  SOL: TokenSOL,
  BNB: TokenBNB,
  XRP: TokenXRP,
  DOGE: TokenDOGE,
  ADA: TokenADA,
  AVAX: TokenAVAX,
  DOT: TokenDOT,
  LINK: TokenLINK,
  TON: TokenTON,
  TRX: TokenTRX,
  LTC: TokenLTC,
};

const FALLBACK_COLORS: Record<string, { bg: string; fg: string }> = {
  XAU: { bg: '#D4AF37', fg: '#111827' },
  GOLD: { bg: '#D4AF37', fg: '#111827' },
  XAG: { bg: '#94A3B8', fg: '#111827' },
  WTI: { bg: '#1E293B', fg: '#F8FAFC' },
  USOIL: { bg: '#1E293B', fg: '#F8FAFC' },
  BRENT: { bg: '#0F172A', fg: '#F8FAFC' },
  UKOIL: { bg: '#0F172A', fg: '#F8FAFC' },
  SPX: { bg: '#0EA5E9', fg: '#FFFFFF' },
  NDX: { bg: '#2563EB', fg: '#FFFFFF' },
  DJI: { bg: '#1D4ED8', fg: '#FFFFFF' },
  UKX: { bg: '#0F766E', fg: '#FFFFFF' },
  FTSE: { bg: '#0F766E', fg: '#FFFFFF' },
  DAX: { bg: '#334155', fg: '#FFFFFF' },
  N225: { bg: '#DC2626', fg: '#FFFFFF' },
};

export function AssetIcon({ symbol, name, size = 'md', className }: AssetIconProps) {
  const clean = (symbol || 'AST').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const TokenIcon = WEB3_TOKEN_ICONS[clean];

  if (TokenIcon) {
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full shrink-0 overflow-hidden',
          SIZE_MAP[size],
          className
        )}
        title={name || symbol}
        aria-hidden="true"
      >
        <TokenIcon size={SIZE_PX[size]} variant="background" />
      </span>
    );
  }

  const palette = FALLBACK_COLORS[clean] || { bg: '#334155', fg: '#F8FAFC' };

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
        <text
          x="12"
          y="15.2"
          textAnchor="middle"
          fill={palette.fg}
          fontSize={clean.length > 3 ? '6.5' : '8.5'}
          fontWeight="800"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {clean.slice(0, 4)}
        </text>
      </svg>
    </span>
  );
}
