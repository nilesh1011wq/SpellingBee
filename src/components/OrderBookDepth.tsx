import React, { useState } from 'react';
import { OrderBookLevel, TapePrint, MarketAsset } from '../types/market';
import { Layers, Shield, Zap, Activity } from 'lucide-react';

interface OrderBookDepthProps {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  tape: TapePrint[];
  asset: MarketAsset;
}

export const OrderBookDepth: React.FC<OrderBookDepthProps> = ({
  bids,
  asks,
  tape,
  asset
}) => {
  const [activeTab, setActiveTab] = useState<'depth' | 'tape'>('depth');

  // Compute bid/ask volume imbalance
  const totalBidVol = bids.reduce((acc, b) => acc + b.size, 0);
  const totalAskVol = asks.reduce((acc, a) => acc + a.size, 0);
  const imbalancePct = Math.round(((totalBidVol - totalAskVol) / (totalBidVol + totalAskVol)) * 100);
  const isBidHeavy = imbalancePct >= 0;

  return (
    <div className="bg-[#0A0D14] border border-[#1F2633] rounded-xl overflow-hidden flex flex-col h-full select-none text-xs font-mono">
      {/* Header Tabs */}
      <div className="h-10 px-3 bg-[#0F131C] border-b border-[#1F2633] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('depth')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'depth'
                ? 'bg-[#1F2633] text-white font-semibold'
                : 'text-[#8B949E] hover:text-white'
            }`}
          >
            Level 2 Depth
          </button>
          <button
            onClick={() => setActiveTab('tape')}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'tape'
                ? 'bg-[#1F2633] text-white font-semibold'
                : 'text-[#8B949E] hover:text-white'
            }`}
          >
            Time & Sales
          </button>
        </div>

        {/* Microstructure Imbalance Tag */}
        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="text-[#6E7681]">Imbalance:</span>
          <span className={`font-bold tabular-nums ${isBidHeavy ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isBidHeavy ? '+' : ''}{imbalancePct}% {isBidHeavy ? 'Bid' : 'Ask'}
          </span>
        </div>
      </div>

      {activeTab === 'depth' ? (
        <div className="flex flex-col flex-1 overflow-hidden p-2">
          {/* Imbalance Meter Bar */}
          <div className="w-full bg-[#161B22] h-1.5 rounded-full overflow-hidden flex mb-2.5">
            <div
              className="bg-emerald-500 transition-all duration-300 h-full"
              style={{ width: `${Math.max(10, Math.min(90, 50 + imbalancePct / 2))}%` }}
            />
            <div
              className="bg-rose-500 transition-all duration-300 h-full"
              style={{ width: `${Math.max(10, Math.min(90, 50 - imbalancePct / 2))}%` }}
            />
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-3 text-[10px] text-[#6E7681] px-2 pb-1.5 font-semibold border-b border-[#1F2633]/60">
            <span>PRICE</span>
            <span className="text-right">SIZE</span>
            <span className="text-right">TOTAL</span>
          </div>

          {/* Asks (Red - in reverse so lowest ask is closest to spread) */}
          <div className="flex flex-col-reverse justify-end flex-1 overflow-y-auto space-y-reverse space-y-0.5 py-1">
            {asks.slice(0, 8).map((ask, idx) => (
              <div
                key={`ask-${idx}`}
                className="relative grid grid-cols-3 text-[11px] px-2 py-0.5 hover:bg-[#161B22] rounded transition-colors"
              >
                {/* Background Depth Bar */}
                <div
                  className="absolute right-0 top-0 bottom-0 bg-rose-500/10 pointer-events-none rounded-r"
                  style={{ width: `${ask.percentage}%` }}
                />
                <span className="text-rose-400 font-bold z-10 tabular-nums">
                  {ask.price.toFixed(asset.tickSize < 0.01 ? 4 : 2)}
                </span>
                <span className="text-right text-[#C9D1D9] z-10 tabular-nums">
                  {ask.size.toLocaleString()}
                </span>
                <span className="text-right text-[#6E7681] z-10 tabular-nums">
                  {ask.total.toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {/* Spread Bar */}
          <div className="my-1.5 py-1.5 px-3 bg-[#0F131C] border-y border-[#1F2633] flex items-center justify-between text-[11px]">
            <span className="text-[#8B949E] font-medium">Spread {asset.spread.toFixed(asset.tickSize < 0.01 ? 4 : 2)}</span>
            <span className="text-white font-bold text-sm tracking-wide tabular-nums">
              ${asset.price.toFixed(asset.tickSize < 0.01 ? 4 : 2)}
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">Equinix Matcher</span>
          </div>

          {/* Bids (Green) */}
          <div className="flex flex-col justify-start flex-1 overflow-y-auto space-y-0.5 py-1">
            {bids.slice(0, 8).map((bid, idx) => (
              <div
                key={`bid-${idx}`}
                className="relative grid grid-cols-3 text-[11px] px-2 py-0.5 hover:bg-[#161B22] rounded transition-colors"
              >
                {/* Background Depth Bar */}
                <div
                  className="absolute right-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none rounded-r"
                  style={{ width: `${bid.percentage}%` }}
                />
                <span className="text-emerald-400 font-bold z-10 tabular-nums">
                  {bid.price.toFixed(asset.tickSize < 0.01 ? 4 : 2)}
                </span>
                <span className="text-right text-[#C9D1D9] z-10 tabular-nums">
                  {bid.size.toLocaleString()}
                </span>
                <span className="text-right text-[#6E7681] z-10 tabular-nums">
                  {bid.total.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Time & Sales (The Tape) */
        <div className="flex flex-col flex-1 overflow-hidden p-2">
          <div className="grid grid-cols-4 text-[10px] text-[#6E7681] px-2 pb-1.5 font-semibold border-b border-[#1F2633]/60">
            <span>TIME</span>
            <span>PRICE</span>
            <span className="text-right">SIZE</span>
            <span className="text-right">VENUE</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 py-1">
            {tape.map((print) => (
              <div
                key={print.id}
                className={`grid grid-cols-4 text-[11px] px-2 py-0.5 rounded transition-colors ${
                  print.isBlockTrade ? 'bg-[#00E5FF]/10 border border-[#00E5FF]/30' : 'hover:bg-[#161B22]'
                }`}
              >
                <span className="text-[#6E7681] text-[10px] tabular-nums">
                  {print.timestamp.split('.')[0]}
                </span>
                <span className={`font-semibold tabular-nums ${print.side === 'buy' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {print.price.toFixed(2)}
                </span>
                <span className={`text-right font-medium tabular-nums ${print.isBlockTrade ? 'text-[#00E5FF] font-bold' : 'text-white'}`}>
                  {print.size.toLocaleString()}
                </span>
                <span className="text-right text-[10px] text-[#8B949E] truncate">
                  {print.isBlockTrade ? 'BLOCK' : print.venue}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
