import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowsRightLeftIcon, BoltIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';
import { INITIAL_CRYPTO_ASSETS, INITIAL_FOREX_PAIRS } from '../../lib/markets';
import { useLanguage } from '../../lib/lang-context';
import { AssetIcon } from './AssetIcon';

const FIAT_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 151.4,
  AED: 3.67,
  PKR: 278.5,
};

export function CryptoForexConverterWidget() {
  const { localePath } = useLanguage();
  const [amount, setAmount] = useState<string>('1');
  const [selectedCryptoId, setSelectedCryptoId] = useState<string>(INITIAL_CRYPTO_ASSETS[0]?.id || 'bitcoin');
  const [targetFiat, setTargetFiat] = useState<string>('USD');

  const selectedAsset = useMemo(
    () => INITIAL_CRYPTO_ASSETS.find((c) => c.id === selectedCryptoId) || INITIAL_CRYPTO_ASSETS[0],
    [selectedCryptoId]
  );

  const convertedValue = useMemo(() => {
    const qty = parseFloat(amount);
    if (isNaN(qty) || qty < 0 || !selectedAsset) return 0;
    const rate = FIAT_RATES[targetFiat] || 1;
    return qty * selectedAsset.priceUsd * rate;
  }, [amount, selectedAsset, targetFiat]);

  const topGainers = useMemo(
    () => [...INITIAL_CRYPTO_ASSETS].sort((a, b) => b.change24h - a.change24h).slice(0, 3),
    []
  );

  const topLosers = useMemo(
    () => [...INITIAL_CRYPTO_ASSETS].sort((a, b) => a.change24h - b.change24h).slice(0, 3),
    []
  );

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Instant Crypto & Fiat Converter Widget */}
      <div className="lg:col-span-6 rounded-xl border border-editorial-border bg-editorial-surface p-5 sm:p-6 space-y-4 shadow-2xs min-w-0">
        <div className="flex items-center justify-between gap-2 border-b border-editorial-border pb-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <ArrowsRightLeftIcon className="h-4 w-4 text-accent shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-base uppercase tracking-tight text-editorial-text truncate">
              Instant Crypto & Currency Converter
            </h3>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-editorial-surface-subtle text-editorial-muted border border-editorial-border whitespace-nowrap shrink-0">
            {INITIAL_FOREX_PAIRS.length}+ Pairs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="conv-qty" className="block text-[11px] font-mono uppercase text-editorial-muted mb-1">
              Amount
            </label>
            <input
              id="conv-qty"
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-editorial-border bg-editorial-bg text-sm font-mono text-editorial-text focus:outline-none focus:border-editorial-text"
            />
          </div>

          <div>
            <label htmlFor="conv-coin" className="block text-[11px] font-mono uppercase text-editorial-muted mb-1">
              Asset
            </label>
            <select
              id="conv-coin"
              value={selectedCryptoId}
              onChange={(e) => setSelectedCryptoId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-editorial-border bg-editorial-bg text-sm font-sans text-editorial-text focus:outline-none focus:border-editorial-text"
            >
              {INITIAL_CRYPTO_ASSETS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.symbol} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="conv-fiat" className="block text-[11px] font-mono uppercase text-editorial-muted mb-1">
              Currency
            </label>
            <select
              id="conv-fiat"
              value={targetFiat}
              onChange={(e) => setTargetFiat(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-editorial-border bg-editorial-bg text-sm font-mono text-editorial-text focus:outline-none focus:border-editorial-text"
            >
              {Object.keys(FIAT_RATES).map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-editorial-surface-subtle border border-editorial-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedAsset && <AssetIcon symbol={selectedAsset.symbol} name={selectedAsset.name} size="md" />}
            <div className="min-w-0">
              <div className="text-xs font-mono text-editorial-muted truncate">
                {amount || '0'} {selectedAsset?.symbol} equals
              </div>
              <div className="font-mono font-bold text-lg sm:text-2xl text-editorial-text tabular-nums">
                {convertedValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} {targetFiat}
              </div>
            </div>
          </div>
          {selectedAsset && (
            <Link
              to={localePath(`/markets/${selectedAsset.id}`)}
              className="px-3 py-1.5 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text text-xs font-sans font-semibold text-editorial-text w-fit whitespace-nowrap shrink-0 transition-colors"
            >
              View Chart
            </Link>
          )}
        </div>
      </div>

      {/* Top Movers (Gainers & Losers) Widget */}
      <div className="lg:col-span-6 rounded-xl border border-editorial-border bg-editorial-surface p-5 sm:p-6 space-y-4 shadow-2xs min-w-0">
        <div className="flex items-center justify-between gap-2 border-b border-editorial-border pb-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <BoltIcon className="h-4 w-4 text-emerald-500 shrink-0" />
            <h3 className="font-display font-bold text-sm sm:text-base uppercase tracking-tight text-editorial-text truncate">
              24h Market Movers
            </h3>
          </div>
          <Link
            to={localePath('/markets/screener')}
            className="text-xs font-mono text-accent hover:underline whitespace-nowrap shrink-0"
          >
            Open Screener
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-500 font-semibold">
              Top Gainers
            </div>
            {topGainers.map((c) => (
              <Link
                key={c.id}
                to={localePath(`/markets/${c.id}`)}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-editorial-border/70 bg-editorial-surface-subtle/50 hover:border-editorial-text transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AssetIcon symbol={c.symbol} name={c.name} size="sm" />
                  <span className="font-display font-semibold text-xs text-editorial-text truncate">
                    {c.symbol}
                  </span>
                </div>
                <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-emerald-500 tabular-nums shrink-0">
                  <ArrowTrendingUpIcon className="h-3 w-3" />
                  +{c.change24h.toFixed(2)}%
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-rose-500 font-semibold">
              Biggest Pullbacks
            </div>
            {topLosers.map((c) => (
              <Link
                key={c.id}
                to={localePath(`/markets/${c.id}`)}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-editorial-border/70 bg-editorial-surface-subtle/50 hover:border-editorial-text transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AssetIcon symbol={c.symbol} name={c.name} size="sm" />
                  <span className="font-display font-semibold text-xs text-editorial-text truncate">
                    {c.symbol}
                  </span>
                </div>
                <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-rose-500 tabular-nums shrink-0">
                  <ArrowTrendingDownIcon className="h-3 w-3" />
                  {c.change24h >= 0 ? '+' : ''}
                  {c.change24h.toFixed(2)}%
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
