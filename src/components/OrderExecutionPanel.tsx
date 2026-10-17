import React, { useState } from 'react';
import { MarketAsset, Position } from '../types/market';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Sliders, 
  ShieldAlert,
  Percent
} from 'lucide-react';

interface OrderExecutionPanelProps {
  asset: MarketAsset;
  positions: Position[];
  onOpenPosition: (pos: Omit<Position, 'id' | 'unrealizedPnl' | 'pnlPercent' | 'openedAt'>) => void;
  onClosePosition: (id: string) => void;
  portfolioBalance: number;
}

export const OrderExecutionPanel: React.FC<OrderExecutionPanelProps> = ({
  asset,
  positions,
  onOpenPosition,
  onClosePosition,
  portfolioBalance
}) => {
  const [side, setSide] = useState<'long' | 'short'>('long');
  const [orderType, setOrderType] = useState<'market' | 'limit' | 'stop_limit' | 'twap'>('market');
  const [amountUsd, setAmountUsd] = useState<number>(10000);
  const [limitPrice, setLimitPrice] = useState<number>(asset.price);
  const [leverage, setLeverage] = useState<number>(1);
  const [stopLossPct, setStopLossPct] = useState<number>(2.0);
  const [takeProfitPct, setTakeProfitPct] = useState<number>(4.5);
  const [activeTab, setActiveTab] = useState<'order' | 'positions'>('order');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Position calculations
  const effectiveSizeUsd = amountUsd * leverage;
  const unitSize = effectiveSizeUsd / (orderType === 'market' ? asset.price : limitPrice || asset.price);
  const estSlippageBps = amountUsd > 50000 ? 1.8 : 0.4;
  const exchangeFeeUsd = effectiveSizeUsd * 0.0003; // 3 bps institutional maker/taker fee
  const marginRequired = effectiveSizeUsd / leverage;
  
  const estimatedLiquidation = side === 'long'
    ? asset.price * (1 - (1 / leverage) * 0.9)
    : asset.price * (1 + (1 / leverage) * 0.9);

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    if (marginRequired > portfolioBalance) {
      setFeedbackMsg('Insufficient unallocated margin.');
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }

    const execPrice = orderType === 'market' ? asset.price : limitPrice;
    const sl = stopLossPct > 0 
      ? (side === 'long' ? execPrice * (1 - stopLossPct / 100) : execPrice * (1 + stopLossPct / 100))
      : undefined;
    const tp = takeProfitPct > 0 
      ? (side === 'long' ? execPrice * (1 + takeProfitPct / 100) : execPrice * (1 - takeProfitPct / 100))
      : undefined;

    onOpenPosition({
      symbol: asset.symbol,
      side,
      entryPrice: execPrice,
      currentPrice: asset.price,
      size: Number(unitSize.toFixed(4)),
      leverage,
      stopLoss: sl ? Number(sl.toFixed(2)) : undefined,
      takeProfit: tp ? Number(tp.toFixed(2)) : undefined,
      liquidationPrice: Number(estimatedLiquidation.toFixed(2)),
    });

    setFeedbackMsg(`Order Filled: ${side.toUpperCase()} ${unitSize.toFixed(2)} ${asset.symbol} @ $${execPrice.toFixed(2)}`);
    setTimeout(() => setFeedbackMsg(null), 3500);
    setActiveTab('positions');
  };

  return (
    <div className="bg-[#0A0D14] border border-[#1F2633] rounded-xl overflow-hidden flex flex-col h-full select-none text-xs font-mono">
      {/* Tab Switcher */}
      <div className="h-10 px-3 bg-[#0F131C] border-b border-[#1F2633] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('order')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'order'
                ? 'bg-[#1F2633] text-white font-semibold'
                : 'text-[#8B949E] hover:text-white'
            }`}
          >
            Order Execution
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'positions'
                ? 'bg-[#1F2633] text-white font-semibold'
                : 'text-[#8B949E] hover:text-white'
            }`}
          >
            <span>Active Positions</span>
            {positions.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] text-[10px] flex items-center justify-center font-bold">
                {positions.length}
              </span>
            )}
          </button>
        </div>

        <div className="text-[11px] text-[#8B949E] tabular-nums">
          Avail: <span className="text-white font-semibold">${portfolioBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
      </div>

      {activeTab === 'order' ? (
        <form onSubmit={handleExecute} className="p-3 flex flex-col gap-3 overflow-y-auto">
          {/* Side Selectors (Institutional Long / Short) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#080B11] border border-[#1F2633] rounded-lg">
            <button
              type="button"
              onClick={() => setSide('long')}
              className={`py-2 rounded font-semibold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer ${
                side === 'long'
                  ? 'bg-emerald-500 text-[#080B11] font-bold shadow-xs'
                  : 'text-[#8B949E] hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>BUY / LONG</span>
            </button>
            <button
              type="button"
              onClick={() => setSide('short')}
              className={`py-2 rounded font-semibold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer ${
                side === 'short'
                  ? 'bg-rose-500 text-white font-bold shadow-xs'
                  : 'text-[#8B949E] hover:text-white'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>SELL / SHORT</span>
            </button>
          </div>

          {/* Order Type Toggle */}
          <div className="grid grid-cols-4 gap-1 text-[11px] bg-[#0F131C] p-1 rounded border border-[#1F2633]/60">
            {(['market', 'limit', 'stop_limit', 'twap'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setOrderType(t)}
                className={`py-1 rounded font-medium capitalize transition-colors cursor-pointer ${
                  orderType === t ? 'bg-[#1F2633] text-white font-semibold' : 'text-[#6E7681] hover:text-white'
                }`}
              >
                {t === 'stop_limit' ? 'Stop-Lmt' : t}
              </button>
            ))}
          </div>

          {/* Price Input (if limit) */}
          {orderType !== 'market' && (
            <div>
              <div className="flex justify-between text-[11px] text-[#8B949E] mb-1">
                <span>Limit Execution Price</span>
                <span className="text-[#6E7681]">Mid: ${asset.price.toFixed(2)}</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(Number(e.target.value))}
                  className="w-full bg-[#080B11] border border-[#1F2633] rounded px-3 py-1.5 text-white font-mono text-xs focus:border-[#00E5FF] focus:outline-hidden"
                />
                <span className="absolute right-3 top-2 text-[#6E7681] text-[10px]">USD</span>
              </div>
            </div>
          )}

          {/* Allocation Amount */}
          <div>
            <div className="flex justify-between text-[11px] text-[#8B949E] mb-1">
              <span>Order Notional Value</span>
              <span className="text-white font-semibold">${amountUsd.toLocaleString()}</span>
            </div>
            <div className="relative">
              <input
                type="number"
                step="500"
                min="100"
                value={amountUsd}
                onChange={(e) => setAmountUsd(Math.max(0, Number(e.target.value)))}
                className="w-full bg-[#080B11] border border-[#1F2633] rounded px-3 py-1.5 text-white font-mono text-xs focus:border-[#00E5FF] focus:outline-hidden"
              />
              <span className="absolute right-3 top-2 text-[#6E7681] text-[10px]">USD</span>
            </div>

            {/* Quick Sizing Buttons */}
            <div className="grid grid-cols-4 gap-1 mt-1.5">
              {[1000, 5000, 25000, 100000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountUsd(val)}
                  className="py-1 rounded bg-[#161B22] hover:bg-[#1F2633] text-[10px] text-[#8B949E] hover:text-white transition-colors cursor-pointer border border-[#21262D]"
                >
                  ${val >= 1000 ? `${val / 1000}k` : val}
                </button>
              ))}
            </div>
          </div>

          {/* Leverage Slider */}
          <div className="p-2 bg-[#0F131C] border border-[#1F2633] rounded">
            <div className="flex justify-between text-[11px] text-[#8B949E] mb-1.5">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3 text-[#00E5FF]" /> Leverage Multiplier
              </span>
              <span className="text-[#00E5FF] font-bold">{leverage}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="w-full accent-[#00E5FF] cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-[#6E7681] mt-1 font-mono">
              <span>1x (Cash)</span>
              <span>5x</span>
              <span>10x</span>
              <span>20x (Max)</span>
            </div>
          </div>

          {/* Risk Management Bounds (SL / TP) */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-[#8B949E] block mb-1">Stop-Loss (-%)</span>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="25"
                value={stopLossPct}
                onChange={(e) => setStopLossPct(Number(e.target.value))}
                className="w-full bg-[#080B11] border border-[#1F2633] rounded px-2.5 py-1 text-rose-400 font-mono text-xs focus:border-rose-500 focus:outline-hidden"
              />
            </div>
            <div>
              <span className="text-[#8B949E] block mb-1">Take-Profit (+%)</span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="50"
                value={takeProfitPct}
                onChange={(e) => setTakeProfitPct(Number(e.target.value))}
                className="w-full bg-[#080B11] border border-[#1F2633] rounded px-2.5 py-1 text-emerald-400 font-mono text-xs focus:border-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Execution Telemetry Readout */}
          <div className="p-2.5 bg-[#080B11] border border-[#1F2633]/80 rounded space-y-1 text-[11px] text-[#8B949E]">
            <div className="flex justify-between">
              <span>Total Position Exposure</span>
              <span className="text-white font-semibold">${effectiveSizeUsd.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Slip & Impact</span>
              <span className="text-white font-semibold">{estSlippageBps} bps</span>
            </div>
            <div className="flex justify-between">
              <span>Exchange Fee (3 bps)</span>
              <span className="text-white font-semibold">${exchangeFeeUsd.toFixed(2)}</span>
            </div>
            {leverage > 1 && (
              <div className="flex justify-between text-rose-400">
                <span>Est. Liquidation Price</span>
                <span className="font-bold">${estimatedLiquidation.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Feedback banner */}
          {feedbackMsg && (
            <div className="p-2 bg-[#00E5FF]/10 border border-[#00E5FF]/40 rounded text-[11px] text-[#00E5FF] flex items-center gap-1.5 animate-in fade-in duration-200">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            className={`w-full py-2.5 rounded-lg font-bold text-xs tracking-wider uppercase transition-all shadow-md cursor-pointer ${
              side === 'long'
                ? 'bg-emerald-500 hover:bg-emerald-400 text-[#080B11] shadow-emerald-500/20'
                : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
            }`}
          >
            CONFIRM {side.toUpperCase()} ({unitSize.toFixed(2)} {asset.symbol})
          </button>
        </form>
      ) : (
        /* Open Positions List */
        <div className="p-2 flex flex-col flex-1 overflow-y-auto">
          {positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 text-center py-8 text-[#6E7681]">
              <ShieldAlert className="w-6 h-6 mb-2 text-[#30363D]" />
              <p className="text-xs">No active positions</p>
              <p className="text-[10px] text-[#484F58] mt-0.5">Use the Order Execution tab to allocate</p>
            </div>
          ) : (
            <div className="space-y-2">
              {positions.map((pos) => {
                const isProfit = pos.unrealizedPnl >= 0;
                return (
                  <div
                    key={pos.id}
                    className="p-2.5 bg-[#0F131C] border border-[#1F2633] rounded-lg text-[11px] hover:border-[#30363D] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-xs">{pos.symbol}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            pos.side === 'long'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {pos.side.toUpperCase()} {pos.leverage}x
                        </span>
                      </div>
                      <button
                        onClick={() => onClosePosition(pos.id)}
                        className="px-2 py-0.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-semibold transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1 text-[#8B949E] text-[10px] mb-2">
                      <div>
                        Size: <span className="text-white">{pos.size} units</span>
                      </div>
                      <div>
                        Entry: <span className="text-white">${pos.entryPrice.toFixed(2)}</span>
                      </div>
                      <div>
                        Mark: <span className="text-white">${pos.currentPrice.toFixed(2)}</span>
                      </div>
                      {pos.stopLoss && (
                        <div>
                          SL: <span className="text-rose-400">${pos.stopLoss.toFixed(2)}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-1.5 border-t border-[#1F2633] flex items-center justify-between">
                      <span className="text-[#6E7681] text-[10px]">Unrealized P&L</span>
                      <span className={`font-bold tabular-nums text-xs ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isProfit ? '+' : ''}${pos.unrealizedPnl.toFixed(2)} ({isProfit ? '+' : ''}{pos.pnlPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
