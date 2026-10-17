import React from 'react';
import { MarketAsset } from '../types/market';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface LiveTickerTapeProps {
  assets: MarketAsset[];
  selectedSymbol: string;
  onSelectAsset: (symbol: string) => void;
  priceTickFlashes: Record<string, 'up' | 'down'>;
}

export const LiveTickerTape: React.FC<LiveTickerTapeProps> = ({
  assets,
  selectedSymbol,
  onSelectAsset,
  priceTickFlashes
}) => {
  return (
    <div className="h-9 bg-[#080B11] border-b border-[#1F2633] flex items-center overflow-x-auto scrollbar-none select-none text-xs font-mono px-2 gap-2">
      <div className="flex items-center gap-1.5 pl-2 pr-3 border-r border-[#1F2633] text-[#8B949E] text-[10px] tracking-wider uppercase shrink-0 font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
        <span>LIVE FEEDS</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {assets.map((asset) => {
          const isSelected = asset.symbol === selectedSymbol;
          const flash = priceTickFlashes[asset.symbol];
          const isPositive = asset.change24h >= 0;

          return (
            <button
              key={asset.symbol}
              onClick={() => onSelectAsset(asset.symbol)}
              className={`flex items-center gap-2 px-2.5 py-1 rounded transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#161B22] border border-[#00E5FF]/40 text-white shadow-[0_0_8px_rgba(0,229,255,0.15)]'
                  : 'hover:bg-[#0F131C] text-[#C9D1D9] border border-transparent'
              } ${
                flash === 'up' ? 'flash-up' : flash === 'down' ? 'flash-down' : ''
              }`}
            >
              <span className="font-bold text-[11px] text-white tracking-wide">
                {asset.symbol}
              </span>
              <span className="text-[11px] tabular-nums font-semibold">
                {asset.assetClass === 'rates' 
                  ? `${asset.price.toFixed(3)}%`
                  : asset.price > 1000 
                    ? asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : asset.price.toFixed(asset.tickSize < 0.01 ? 4 : 2)
                }
              </span>

              <span
                className={`flex items-center gap-0.5 text-[10px] font-semibold tabular-nums ${
                  isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="w-2.5 h-2.5" />
                ) : (
                  <TrendingDown className="w-2.5 h-2.5" />
                )}
                <span>
                  {isPositive ? '+' : ''}
                  {asset.change24hPercent.toFixed(2)}%
                </span>
              </span>

              <span className="text-[9px] text-[#6E7681] hidden sm:inline">
                Vol {asset.volume24h}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
