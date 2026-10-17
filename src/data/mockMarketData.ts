import { MarketAsset, Candle, OrderBookLevel, TapePrint, StrategyItem, MacroIndicator } from '../types/market';

export const INITIAL_ASSETS: MarketAsset[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    assetClass: 'equities',
    price: 128.45,
    change24h: 3.82,
    change24hPercent: 3.06,
    high24h: 129.80,
    low24h: 124.20,
    volume24h: '48.2M',
    vwap: 127.15,
    atr14: 4.12,
    impliedVol30d: 48.6,
    marketCap: '$3.15T',
    beta: 2.14,
    exchange: 'NASDAQ',
    tickSize: 0.01,
    spread: 0.02
  },
  {
    symbol: 'SPX',
    name: 'S&P 500 Index',
    assetClass: 'equities',
    price: 5892.40,
    change24h: 34.60,
    change24hPercent: 0.59,
    high24h: 5905.10,
    low24h: 5854.30,
    volume24h: '$32.4B',
    vwap: 5881.20,
    atr14: 42.50,
    impliedVol30d: 14.8,
    beta: 1.00,
    exchange: 'CBOE',
    tickSize: 0.25,
    spread: 0.25
  },
  {
    symbol: 'NDX',
    name: 'Nasdaq 100 Index',
    assetClass: 'equities',
    price: 20410.15,
    change24h: 182.40,
    change24hPercent: 0.90,
    high24h: 20465.00,
    low24h: 20210.80,
    volume24h: '$19.8B',
    vwap: 20340.50,
    atr14: 188.20,
    impliedVol30d: 18.2,
    beta: 1.28,
    exchange: 'NASDAQ',
    tickSize: 0.50,
    spread: 0.50
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    assetClass: 'equities',
    price: 231.80,
    change24h: 1.45,
    change24hPercent: 0.63,
    high24h: 233.10,
    low24h: 229.50,
    volume24h: '38.4M',
    vwap: 231.10,
    atr14: 3.40,
    impliedVol30d: 22.4,
    marketCap: '$3.52T',
    beta: 1.05,
    exchange: 'NASDAQ',
    tickSize: 0.01,
    spread: 0.02
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    assetClass: 'equities',
    price: 438.20,
    change24h: -1.85,
    change24hPercent: -0.42,
    high24h: 442.00,
    low24h: 436.40,
    volume24h: '18.1M',
    vwap: 439.05,
    atr14: 5.60,
    impliedVol30d: 24.1,
    marketCap: '$3.26T',
    beta: 1.18,
    exchange: 'NASDAQ',
    tickSize: 0.01,
    spread: 0.03
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    assetClass: 'equities',
    price: 254.10,
    change24h: 8.90,
    change24hPercent: 3.63,
    high24h: 256.40,
    low24h: 244.20,
    volume24h: '74.2M',
    vwap: 251.30,
    atr14: 9.80,
    impliedVol30d: 54.2,
    marketCap: '$808B',
    beta: 2.38,
    exchange: 'NASDAQ',
    tickSize: 0.01,
    spread: 0.04
  },
  {
    symbol: 'EUR/USD',
    name: 'Euro / US Dollar',
    assetClass: 'macro_fx',
    price: 1.0872,
    change24h: -0.0018,
    change24hPercent: -0.17,
    high24h: 1.0915,
    low24h: 1.0858,
    volume24h: '$118B',
    vwap: 1.0884,
    atr14: 0.0048,
    impliedVol30d: 6.8,
    exchange: 'EBS / Currenex',
    tickSize: 0.0001,
    spread: 0.0001
  },
  {
    symbol: 'USD/JPY',
    name: 'US Dollar / Japanese Yen',
    assetClass: 'macro_fx',
    price: 149.25,
    change24h: 0.62,
    change24hPercent: 0.42,
    high24h: 149.80,
    low24h: 148.45,
    volume24h: '$84B',
    vwap: 149.02,
    atr14: 0.92,
    impliedVol30d: 11.4,
    exchange: 'EBS',
    tickSize: 0.01,
    spread: 0.01
  },
  {
    symbol: 'US10Y',
    name: 'US 10-Year Benchmark Yield',
    assetClass: 'rates',
    price: 4.084,
    change24h: 0.042,
    change24hPercent: 1.04,
    high24h: 4.112,
    low24h: 4.032,
    volume24h: '$410B',
    vwap: 4.072,
    atr14: 0.068,
    impliedVol30d: 18.2,
    exchange: 'GovPX',
    tickSize: 0.001,
    spread: 0.002
  },
  {
    symbol: 'BRENT',
    name: 'Brent Crude Oil Spot',
    assetClass: 'commodities',
    price: 78.40,
    change24h: 1.65,
    change24hPercent: 2.15,
    high24h: 79.10,
    low24h: 76.50,
    volume24h: '$24.6B',
    vwap: 77.80,
    atr14: 1.95,
    impliedVol30d: 32.5,
    exchange: 'ICE Futures',
    tickSize: 0.01,
    spread: 0.02
  },
  {
    symbol: 'GOLD',
    name: 'Gold Spot Bullion (XAU/USD)',
    assetClass: 'commodities',
    price: 2668.50,
    change24h: 12.80,
    change24hPercent: 0.48,
    high24h: 2674.20,
    low24h: 2652.10,
    volume24h: '$48B',
    vwap: 2662.30,
    atr14: 21.40,
    impliedVol30d: 15.6,
    exchange: 'LBMA',
    tickSize: 0.10,
    spread: 0.20
  },
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin Institutional Spot',
    assetClass: 'crypto',
    price: 66420.00,
    change24h: 1840.00,
    change24hPercent: 2.85,
    high24h: 66890.00,
    low24h: 64210.00,
    volume24h: '$28.4B',
    vwap: 65800.00,
    atr14: 1950.00,
    impliedVol30d: 46.2,
    marketCap: '$1.31T',
    beta: 1.82,
    exchange: 'Coinbase Prime',
    tickSize: 0.50,
    spread: 1.00
  }
];

// Generate deterministic & dynamic candles with mathematical realism
export function generateCandles(basePrice: number, count: number = 60, volatilityPct: number = 0.015): Candle[] {
  const candles: Candle[] = [];
  let current = basePrice * 0.94;
  const now = Date.now();
  const stepMs = 3600 * 1000; // 1 hour step

  // We walk forward
  for (let i = count; i >= 0; i--) {
    const timestamp = now - i * stepMs;
    const date = new Date(timestamp);
    const dateStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + (date.getMonth() + 1) + '/' + date.getDate();

    // Brownian motion with mean-reversion pull toward basePrice
    const pull = (basePrice - current) * 0.035;
    const noise = (Math.random() - 0.48) * (basePrice * volatilityPct);
    const delta = pull + noise;

    const open = current;
    const close = Math.max(open * 0.7, open + delta);
    const highWick = Math.random() * (basePrice * volatilityPct * 0.6);
    const lowWick = Math.random() * (basePrice * volatilityPct * 0.6);
    const high = Math.max(open, close) + highWick;
    const low = Math.min(open, close) - lowWick;
    const volume = Math.floor(15000 + Math.random() * 85000);

    candles.push({
      timestamp,
      dateStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });

    current = close;
  }

  // Calculate EMA 20 & EMA 50 & Bollinger Bands
  const k20 = 2 / (20 + 1);
  const k50 = 2 / (50 + 1);
  let ema20 = candles[0].close;
  let ema50 = candles[0].close;

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i].close;
    ema20 = c * k20 + ema20 * (1 - k20);
    ema50 = c * k50 + ema50 * (1 - k50);
    candles[i].ema20 = Number(ema20.toFixed(2));
    candles[i].ema50 = Number(ema50.toFixed(2));

    // Bollinger Band (20-period SMA + 2*sigma)
    if (i >= 19) {
      const slice = candles.slice(i - 19, i + 1).map(x => x.close);
      const sma = slice.reduce((a, b) => a + b, 0) / 20;
      const variance = slice.reduce((a, b) => a + Math.pow(b - sma, 2), 0) / 20;
      const stdev = Math.sqrt(variance);
      candles[i].upperBollinger = Number((sma + 2 * stdev).toFixed(2));
      candles[i].lowerBollinger = Number((sma - 2 * stdev).toFixed(2));
    }
  }

  return candles;
}

// Generate realistic 10-level order book
export function generateOrderBook(midPrice: number, tickSize: number = 0.01): { bids: OrderBookLevel[]; asks: OrderBookLevel[] } {
  const bids: OrderBookLevel[] = [];
  const asks: OrderBookLevel[] = [];

  let cumBid = 0;
  for (let i = 1; i <= 10; i++) {
    const price = Number((midPrice - i * tickSize * (1 + Math.random() * 0.5)).toFixed(2));
    const size = Math.floor(250 + Math.random() * 2400 + (i === 3 ? 4200 : 0)); // block at level 3
    cumBid += size;
    bids.push({ price, size, total: cumBid, percentage: 0 });
  }

  let cumAsk = 0;
  for (let i = 1; i <= 10; i++) {
    const price = Number((midPrice + i * tickSize * (1 + Math.random() * 0.5)).toFixed(2));
    const size = Math.floor(220 + Math.random() * 2200 + (i === 5 ? 5100 : 0)); // institutional ask wall
    cumAsk += size;
    asks.push({ price, size, total: cumAsk, percentage: 0 });
  }

  const maxTotal = Math.max(cumBid, cumAsk);
  bids.forEach(b => b.percentage = Math.round((b.total / maxTotal) * 100));
  asks.forEach(a => a.percentage = Math.round((a.total / maxTotal) * 100));

  return { bids, asks };
}

// Generate real-time tape prints
export function generateInitialTape(midPrice: number): TapePrint[] {
  const venues = ['NASDAQ', 'ARCA', 'IEX', 'BATS', 'DARK_POOL_CROSS', 'DIRECT_EDGE'];
  const prints: TapePrint[] = [];

  for (let i = 0; i < 15; i++) {
    const isBuy = Math.random() > 0.46;
    const offset = (Math.random() - 0.5) * 0.08;
    const price = Number((midPrice + offset).toFixed(2));
    const isBlock = Math.random() > 0.82;
    const size = isBlock ? Math.floor(5000 + Math.random() * 18000) : Math.floor(50 + Math.random() * 750);
    const venue = isBlock ? 'DARK_POOL_CROSS' : venues[Math.floor(Math.random() * venues.length)];

    const date = new Date(Date.now() - i * 1400);
    const timestamp = date.toTimeString().split(' ')[0] + '.' + String(date.getMilliseconds()).padStart(3, '0');

    prints.push({
      id: `tape-${i}-${Date.now()}`,
      timestamp,
      price,
      size,
      side: isBuy ? 'buy' : 'sell',
      isBlockTrade: isBlock,
      venue
    });
  }

  return prints;
}

// Quantitative Algorithm Strategies
export const INITIAL_STRATEGIES: StrategyItem[] = [
  {
    id: 'strat-1',
    name: 'StatArb Tech Cointegration Alpha',
    category: 'Arbitrage',
    status: 'active',
    cagr: 28.4,
    sharpeRatio: 2.68,
    sortinoRatio: 3.42,
    maxDrawdown: -4.8,
    winRate: 72.4,
    tradesCount: 1482,
    description: 'High-frequency statistical pairs trading between leading semiconductor equities (NVDA, TSM, ASML, AMD) exploiting mean-reverting 60-day Johansen cointegration vectors with dynamic half-life sizing.',
    benchmarkAlpha: 14.2,
    allocationUsd: 12500000
  },
  {
    id: 'strat-2',
    name: 'Deep Volatility Skew Harvesting',
    category: 'Volatility',
    status: 'active',
    cagr: 22.8,
    sharpeRatio: 2.14,
    sortinoRatio: 2.85,
    maxDrawdown: -6.2,
    winRate: 67.8,
    tradesCount: 894,
    description: 'Harvests variance risk premium and options skew curvature across SPX and NDX surface by deploying delta-neutral calendar butterfly structures during elevated implied-to-realized volatility spreads.',
    benchmarkAlpha: 11.5,
    allocationUsd: 8750000
  },
  {
    id: 'strat-3',
    name: 'Neural Order-Flow Imbalance & FVG',
    category: 'Momentum',
    status: 'active',
    cagr: 34.6,
    sharpeRatio: 2.82,
    sortinoRatio: 3.91,
    maxDrawdown: -5.1,
    winRate: 69.1,
    tradesCount: 2310,
    description: 'Sub-millisecond tape detection engine that identifies institutional block absorption, liquidity voids, and Fair Value Gaps (FVG) to front-run systematic gamma hedging cascades.',
    benchmarkAlpha: 18.9,
    allocationUsd: 15000000
  },
  {
    id: 'strat-4',
    name: 'Global Macro Sovereign Curve Breakout',
    category: 'Macro Factor',
    status: 'active',
    cagr: 19.5,
    sharpeRatio: 1.95,
    sortinoRatio: 2.45,
    maxDrawdown: -3.9,
    winRate: 64.5,
    tradesCount: 420,
    description: 'Multi-asset systematic trend capture trading 2Y/10Y steepeners, DXY dollar index breakout channels, and commodity inventory cycle inflection points with strict factor de-biasing.',
    benchmarkAlpha: 8.8,
    allocationUsd: 20000000
  }
];

// Macro Economic Indicators
export const MACRO_CALENDAR: MacroIndicator[] = [
  {
    name: 'US Core CPI (MoM)',
    currentValue: '0.24%',
    previousValue: '0.28%',
    consensus: '0.20%',
    impact: 'high',
    trend: 'decreasing',
    nextRelease: 'In 3 Days · 08:30 EST'
  },
  {
    name: 'FOMC Target Rate (Upper Bound)',
    currentValue: '5.00%',
    previousValue: '5.25%',
    consensus: '4.75%',
    impact: 'high',
    trend: 'decreasing',
    nextRelease: 'Nov 7 · 14:00 EST'
  },
  {
    name: 'US Non-Farm Payrolls',
    currentValue: '254K',
    previousValue: '159K',
    consensus: '145K',
    impact: 'high',
    trend: 'increasing',
    nextRelease: 'First Friday of Month'
  },
  {
    name: 'Fed Reverse Repo (RRP) Facility',
    currentValue: '$282.4B',
    previousValue: '$312.1B',
    consensus: '$290.0B',
    impact: 'medium',
    trend: 'decreasing',
    nextRelease: 'Daily · 13:15 EST'
  },
  {
    name: 'US High Yield Option-Adjusted Spread',
    currentValue: '298 bps',
    previousValue: '315 bps',
    consensus: '310 bps',
    impact: 'medium',
    trend: 'decreasing',
    nextRelease: 'Daily Close'
  }
];
