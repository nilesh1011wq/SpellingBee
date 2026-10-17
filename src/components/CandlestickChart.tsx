import React, { useState, useMemo, useRef } from 'react';
import { Candle, MarketAsset } from '../types/market';
import { 
  BarChart2, 
  Eye, 
  Layers, 
  Maximize2, 
  TrendingUp,
  Crosshair,
  RefreshCw
} from 'lucide-react';

interface CandlestickChartProps {
  candles: Candle[];
  asset: MarketAsset;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
  onRefreshCandles: () => void;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  candles,
  asset,
  timeframe,
  onTimeframeChange,
  onRefreshCandles
}) => {
  // Overlay states
  const [showEma20, setShowEma20] = useState(true);
  const [showEma50, setShowEma50] = useState(true);
  const [showBollinger, setShowBollinger] = useState(true);
  const [showVolumeProfile, setShowVolumeProfile] = useState(true);
  const [showLiquidityLevels, setShowLiquidityLevels] = useState(true);

  // Crosshair hover state
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const timeframes = ['1m', '5m', '15m', '1h', '4h', '1D', '1W'];

  // Dimensions
  const chartHeight = 380;
  const volumeHeight = 70;
  const totalSvgHeight = chartHeight + volumeHeight;
  const paddingRight = 65; // Price axis
  const paddingBottom = 22; // Time axis
  const paddingTop = 20;

  // Min and max price calculations
  const { minPrice, maxPrice, maxVolume, priceRange } = useMemo(() => {
    if (!candles.length) return { minPrice: 0, maxPrice: 100, maxVolume: 1, priceRange: 100 };
    let min = Infinity;
    let max = -Infinity;
    let maxVol = 0;

    candles.forEach((c) => {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
      if (c.upperBollinger && c.upperBollinger > max) max = c.upperBollinger;
      if (c.lowerBollinger && c.lowerBollinger < min) min = c.lowerBollinger;
    });

    // Add 4% buffer for headroom and footroom
    const span = max - min || 1;
    const bufferedMin = min - span * 0.04;
    const bufferedMax = max + span * 0.04;

    return {
      minPrice: bufferedMin,
      maxPrice: bufferedMax,
      maxVolume: maxVol || 1,
      priceRange: bufferedMax - bufferedMin,
    };
  }, [candles]);

  // Volume Profile (Price-at-Volume distribution)
  const volumeProfileBins = useMemo(() => {
    if (!candles.length) return [];
    const binCount = 20;
    const binSize = priceRange / binCount;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      priceStart: minPrice + i * binSize,
      priceEnd: minPrice + (i + 1) * binSize,
      volume: 0,
      buyVol: 0,
      sellVol: 0,
    }));

    candles.forEach((c) => {
      const avgPrice = (c.high + c.low) / 2;
      const binIdx = Math.min(
        binCount - 1,
        Math.max(0, Math.floor((avgPrice - minPrice) / binSize))
      );
      bins[binIdx].volume += c.volume;
      if (c.close >= c.open) {
        bins[binIdx].buyVol += c.volume;
      } else {
        bins[binIdx].sellVol += c.volume;
      }
    });

    const maxBinVol = Math.max(...bins.map((b) => b.volume), 1);
    return bins.map((b) => ({
      ...b,
      relativeWidth: (b.volume / maxBinVol) * 120, // max 120px wide
    }));
  }, [candles, minPrice, priceRange]);

  // Price coordinate mapper
  const getY = (price: number) => {
    return (
      paddingTop +
      (1 - (price - minPrice) / priceRange) * (chartHeight - paddingTop)
    );
  };

  const getPriceFromY = (y: number) => {
    const norm = 1 - (y - paddingTop) / (chartHeight - paddingTop);
    return minPrice + norm * priceRange;
  };

  // Handle crosshair
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const candleAreaWidth = rect.width - paddingRight;
    const candleWidth = candleAreaWidth / Math.max(candles.length, 1);
    const index = Math.floor(x / candleWidth);

    if (index >= 0 && index < candles.length) {
      setHoveredIndex(index);
      setMousePos({ x, y });
    } else {
      setHoveredIndex(null);
      setMousePos(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    setMousePos(null);
  };

  // Currently active or hovered candle
  const activeCandle = hoveredIndex !== null ? candles[hoveredIndex] : candles[candles.length - 1];

  // Key liquidity zones (Fair value gaps / Order blocks)
  const liquidityZones = useMemo(() => {
    if (candles.length < 5) return [];
    const zones = [];
    // Identify FVG between candle i-2 high and candle i low
    for (let i = 2; i < candles.length; i += 8) {
      if (candles[i].low > candles[i - 2].high) {
        zones.push({
          top: candles[i].low,
          bottom: candles[i - 2].high,
          type: 'bullish_fvg',
          label: 'Bullish FVG (Imbalance)',
        });
      }
    }
    // High liquidity shelf
    const poc = volumeProfileBins.reduce(
      (max, b) => (b.volume > max.volume ? b : max),
      volumeProfileBins[0] || { priceStart: 0, priceEnd: 0, volume: 0 }
    );
    if (poc) {
      zones.push({
        top: poc.priceEnd,
        bottom: poc.priceStart,
        type: 'poc',
        label: 'VPOC (Volume Point of Control)',
      });
    }
    return zones;
  }, [candles, volumeProfileBins]);

  return (
    <div
      ref={containerRef}
      className="bg-[#0A0D14] border border-[#1F2633] rounded-xl overflow-hidden flex flex-col select-none"
    >
      {/* Chart Control Toolbar */}
      <div className="h-11 px-3 bg-[#0F131C] border-b border-[#1F2633] flex items-center justify-between gap-2 text-xs">
        {/* Timeframe Selectors */}
        <div className="flex items-center gap-1">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => onTimeframeChange(tf)}
              className={`px-2.5 py-1 rounded font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                timeframe === tf
                  ? 'bg-[#1F2633] text-[#00E5FF] border border-[#00E5FF]/30'
                  : 'text-[#8B949E] hover:text-white hover:bg-[#161B22]'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Technical Overlays Toggles */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setShowEma20(!showEma20)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showEma20
                ? 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/40'
                : 'bg-transparent text-[#6E7681] border-[#21262D]'
            }`}
          >
            EMA 20
          </button>

          <button
            onClick={() => setShowEma50(!showEma50)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showEma50
                ? 'bg-[#A78BFA]/10 text-[#A78BFA] border-[#A78BFA]/40'
                : 'bg-transparent text-[#6E7681] border-[#21262D]'
            }`}
          >
            EMA 50
          </button>

          <button
            onClick={() => setShowBollinger(!showBollinger)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showBollinger
                ? 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/40'
                : 'bg-transparent text-[#6E7681] border-[#21262D]'
            }`}
          >
            BB (20,2)
          </button>

          <button
            onClick={() => setShowVolumeProfile(!showVolumeProfile)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showVolumeProfile
                ? 'bg-amber-400/10 text-amber-400 border-amber-400/40'
                : 'bg-transparent text-[#6E7681] border-[#21262D]'
            }`}
          >
            Vol Profile
          </button>

          <button
            onClick={() => setShowLiquidityLevels(!showLiquidityLevels)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
              showLiquidityLevels
                ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/40'
                : 'bg-transparent text-[#6E7681] border-[#21262D]'
            }`}
          >
            FVG/VPOC
          </button>

          <button
            onClick={onRefreshCandles}
            className="p-1 rounded text-[#8B949E] hover:text-white hover:bg-[#1F2633] transition-colors cursor-pointer"
            title="Refresh stream"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* OHLCV Legend Bar */}
      {activeCandle && (
        <div className="px-4 py-1.5 bg-[#0A0D14] border-b border-[#1F2633]/60 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-[#8B949E]">
          <span className="text-white font-bold">{asset.symbol}</span>
          <span className="text-[#6E7681]">{activeCandle.dateStr}</span>
          <span>
            O: <span className="text-white font-medium">{activeCandle.open.toFixed(2)}</span>
          </span>
          <span>
            H: <span className="text-emerald-400 font-medium">{activeCandle.high.toFixed(2)}</span>
          </span>
          <span>
            L: <span className="text-rose-400 font-medium">{activeCandle.low.toFixed(2)}</span>
          </span>
          <span>
            C: <span className={activeCandle.close >= activeCandle.open ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
              {activeCandle.close.toFixed(2)}
            </span>
          </span>
          <span>
            Vol: <span className="text-white font-medium">{activeCandle.volume.toLocaleString()}</span>
          </span>
          {showEma20 && activeCandle.ema20 && (
            <span className="text-[#00E5FF]">
              EMA20: {activeCandle.ema20.toFixed(2)}
            </span>
          )}
          {showEma50 && activeCandle.ema50 && (
            <span className="text-[#A78BFA]">
              EMA50: {activeCandle.ema50.toFixed(2)}
            </span>
          )}
        </div>
      )}

      {/* SVG Canvas Chart */}
      <div className="relative w-full h-[450px] bg-[#080B11] cursor-crosshair overflow-hidden">
        <svg
          className="w-full h-full"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          viewBox={`0 0 1000 ${totalSvgHeight}`}
          preserveAspectRatio="none"
        >
          <defs>
            {/* Bollinger Band Shading Gradient */}
            <linearGradient id="bbGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
            </linearGradient>

            {/* Grid line pattern */}
            <pattern id="gridPattern" width="100" height="40" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 40" fill="none" stroke="#161B22" strokeWidth="0.8" strokeDasharray="3,3" />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect width="1000" height={chartHeight} fill="url(#gridPattern)" />

          {/* Liquidity Zones & Order Blocks (Fair Value Gaps) */}
          {showLiquidityLevels &&
            liquidityZones.map((zone, idx) => {
              const y1 = getY(zone.top);
              const y2 = getY(zone.bottom);
              const height = Math.max(3, Math.abs(y2 - y1));
              const topY = Math.min(y1, y2);

              return (
                <g key={`zone-${idx}`}>
                  <rect
                    x={0}
                    y={topY}
                    width={1000 - paddingRight}
                    height={height}
                    fill={zone.type === 'poc' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.08)'}
                    stroke={zone.type === 'poc' ? 'rgba(245, 158, 11, 0.4)' : 'rgba(16, 185, 129, 0.3)'}
                    strokeWidth="0.8"
                    strokeDasharray={zone.type === 'poc' ? '4,4' : 'none'}
                  />
                  <text
                    x={12}
                    y={topY + height / 2 + 3}
                    fill={zone.type === 'poc' ? '#F59E0B' : '#10B981'}
                    fontSize="9"
                    fontFamily="monospace"
                    opacity="0.8"
                  >
                    {zone.label}
                  </text>
                </g>
              );
            })}

          {/* Volume Profile (Horizontal price density histogram on right side) */}
          {showVolumeProfile && (
            <g opacity="0.65">
              {volumeProfileBins.map((bin, i) => {
                const y1 = getY(bin.priceEnd);
                const y2 = getY(bin.priceStart);
                const h = Math.max(2, Math.abs(y2 - y1) - 1);
                const barWidth = bin.relativeWidth;
                const xPos = 1000 - paddingRight - barWidth;

                return (
                  <g key={`vp-${i}`}>
                    <rect
                      x={xPos}
                      y={Math.min(y1, y2)}
                      width={barWidth}
                      height={h}
                      fill="rgba(56, 189, 248, 0.18)"
                      stroke="rgba(56, 189, 248, 0.35)"
                      strokeWidth="0.5"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Bollinger Bands Shaded Corridor & Lines */}
          {showBollinger && candles.some((c) => c.upperBollinger) && (
            <g>
              {/* Upper Line */}
              <path
                d={candles.reduce((acc, c, i) => {
                  if (!c.upperBollinger) return acc;
                  const x = (i + 0.5) * ((1000 - paddingRight) / candles.length);
                  const y = getY(c.upperBollinger);
                  return acc + (i === 0 || !acc ? `M ${x} ${y}` : ` L ${x} ${y}`);
                }, '')}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="0.9"
                strokeDasharray="2,2"
                opacity="0.6"
              />
              {/* Lower Line */}
              <path
                d={candles.reduce((acc, c, i) => {
                  if (!c.lowerBollinger) return acc;
                  const x = (i + 0.5) * ((1000 - paddingRight) / candles.length);
                  const y = getY(c.lowerBollinger);
                  return acc + (i === 0 || !acc ? `M ${x} ${y}` : ` L ${x} ${y}`);
                }, '')}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="0.9"
                strokeDasharray="2,2"
                opacity="0.6"
              />
            </g>
          )}

          {/* EMA 50 Line (Purple) */}
          {showEma50 && (
            <path
              d={candles.reduce((acc, c, i) => {
                if (!c.ema50) return acc;
                const x = (i + 0.5) * ((1000 - paddingRight) / candles.length);
                const y = getY(c.ema50);
                return acc + (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
              }, '')}
              fill="none"
              stroke="#A78BFA"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          )}

          {/* EMA 20 Line (Cyan) */}
          {showEma20 && (
            <path
              d={candles.reduce((acc, c, i) => {
                if (!c.ema20) return acc;
                const x = (i + 0.5) * ((1000 - paddingRight) / candles.length);
                const y = getY(c.ema20);
                return acc + (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
              }, '')}
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          )}

          {/* Candlesticks Rendering */}
          {candles.map((candle, idx) => {
            const candleAreaWidth = 1000 - paddingRight;
            const step = candleAreaWidth / candles.length;
            const x = idx * step;
            const centerX = x + step / 2;
            const candleWidth = Math.max(3, step * 0.72);

            const isGreen = candle.close >= candle.open;
            const color = isGreen ? '#10B981' : '#F43F5E';

            const openY = getY(candle.open);
            const closeY = getY(candle.close);
            const highY = getY(candle.high);
            const lowY = getY(candle.low);

            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.max(2, Math.abs(closeY - openY));

            return (
              <g key={`candle-${idx}`}>
                {/* Upper Wick */}
                <line
                  x1={centerX}
                  y1={highY}
                  x2={centerX}
                  y2={bodyTop}
                  stroke={color}
                  strokeWidth="1.2"
                />

                {/* Lower Wick */}
                <line
                  x1={centerX}
                  y1={bodyTop + bodyHeight}
                  x2={centerX}
                  y2={lowY}
                  stroke={color}
                  strokeWidth="1.2"
                />

                {/* Candle Body */}
                <rect
                  x={centerX - candleWidth / 2}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={isGreen ? '#10B981' : '#F43F5E'}
                  rx="1"
                />
              </g>
            );
          })}

          {/* Volume Histogram (Sub-panel below chart) */}
          <line
            x1="0"
            y1={chartHeight}
            x2="1000"
            y2={chartHeight}
            stroke="#1F2633"
            strokeWidth="1"
          />

          {candles.map((candle, idx) => {
            const candleAreaWidth = 1000 - paddingRight;
            const step = candleAreaWidth / candles.length;
            const centerX = idx * step + step / 2;
            const width = Math.max(2, step * 0.68);
            const volHeight = (candle.volume / maxVolume) * (volumeHeight - paddingBottom);
            const y = totalSvgHeight - paddingBottom - volHeight;
            const isGreen = candle.close >= candle.open;

            return (
              <rect
                key={`vol-${idx}`}
                x={centerX - width / 2}
                y={y}
                width={width}
                height={volHeight}
                fill={isGreen ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)'}
              />
            );
          })}

          {/* Interactive Crosshair & Cursor HUD */}
          {mousePos && hoveredIndex !== null && (
            <g>
              {/* Horizontal line */}
              <line
                x1="0"
                y1={mousePos.y}
                x2={1000 - paddingRight}
                y2={mousePos.y}
                stroke="#6E7681"
                strokeWidth="1"
                strokeDasharray="3,3"
              />

              {/* Vertical line */}
              <line
                x1={mousePos.x}
                y1="0"
                x2={mousePos.x}
                y2={totalSvgHeight - paddingBottom}
                stroke="#6E7681"
                strokeWidth="1"
                strokeDasharray="3,3"
              />

              {/* Price Tag Bubble on Price Axis */}
              <g transform={`translate(${1000 - paddingRight}, ${mousePos.y - 10})`}>
                <rect width={paddingRight} height="20" fill="#1F2633" rx="3" />
                <text
                  x="6"
                  y="14"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {getPriceFromY(mousePos.y).toFixed(2)}
                </text>
              </g>
            </g>
          )}

          {/* Price Axis (Vertical right side) */}
          <g>
            <line
              x1={1000 - paddingRight}
              y1="0"
              x2={1000 - paddingRight}
              y2={totalSvgHeight}
              stroke="#1F2633"
              strokeWidth="1"
            />
            {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
              const price = minPrice + (1 - pct) * priceRange;
              const y = paddingTop + pct * (chartHeight - paddingTop);
              return (
                <g key={`axis-${pct}`}>
                  <line
                    x1={1000 - paddingRight}
                    y1={y}
                    x2={1000 - paddingRight + 4}
                    y2={y}
                    stroke="#30363D"
                  />
                  <text
                    x={1000 - paddingRight + 8}
                    y={y + 3.5}
                    fill="#8B949E"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {price.toFixed(asset.tickSize < 0.01 ? 4 : 2)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Time Axis (Horizontal bottom) */}
          <g>
            {[0, 0.25, 0.5, 0.75, 0.95].map((pct) => {
              const idx = Math.floor(pct * (candles.length - 1));
              const candle = candles[idx];
              if (!candle) return null;
              const x = (idx + 0.5) * ((1000 - paddingRight) / candles.length);
              return (
                <text
                  key={`time-${pct}`}
                  x={x}
                  y={totalSvgHeight - 6}
                  fill="#6E7681"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {candle.dateStr.split(' ')[0]}
                </text>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
