export type AssetClass = 'equities' | 'macro_fx' | 'rates' | 'commodities' | 'crypto';

export interface MarketAsset {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  price: number;
  change24h: number;
  change24hPercent: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  vwap: number;
  atr14: number;
  impliedVol30d: number;
  marketCap?: string;
  beta?: number;
  exchange: string;
  tickSize: number;
  spread: number;
}

export interface Candle {
  timestamp: number;
  dateStr: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
  ema50?: number;
  upperBollinger?: number;
  lowerBollinger?: number;
}

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
  percentage: number;
}

export interface TapePrint {
  id: string;
  timestamp: string;
  price: number;
  size: number;
  side: 'buy' | 'sell';
  isBlockTrade: boolean;
  venue: string;
}

export interface Position {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  entryPrice: number;
  currentPrice: number;
  size: number;
  leverage: number;
  unrealizedPnl: number;
  pnlPercent: number;
  stopLoss?: number;
  takeProfit?: number;
  liquidationPrice: number;
  openedAt: string;
}

export interface AIIntelligenceReport {
  regime: string;
  confidenceScore: number;
  executiveSummary: string;
  catalysts: string[];
  keyLevels: {
    pivot: string;
    support1: string;
    support2: string;
    resistance1: string;
    resistance2: string;
    gammaFlip: string;
  };
  scenarioProbabilities: {
    baseCase: { probability: number; target: string; rationale: string };
    bullCase: { probability: number; target: string; rationale: string };
    bearCase: { probability: number; target: string; rationale: string };
  };
  tacticalPlaybook: {
    bias: string;
    optimalEntry: string;
    stopLossBps: number;
    targetReturnBps: number;
    recommendedStrategy: string;
    maxDrawdownRisk: string;
  };
  microstructure: {
    bidAskImbalance: string;
    darkPoolRatio: string;
    vwapDeviation: string;
    institutionalBlockVolume: string;
  };
}

export interface StrategyItem {
  id: string;
  name: string;
  category: 'Arbitrage' | 'Volatility' | 'Momentum' | 'Macro Factor';
  status: 'active' | 'backtesting' | 'paused';
  cagr: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  winRate: number;
  tradesCount: number;
  description: string;
  benchmarkAlpha: number;
  allocationUsd: number;
}

export interface MacroIndicator {
  name: string;
  currentValue: string;
  previousValue: string;
  consensus: string;
  impact: 'high' | 'medium' | 'low';
  trend: 'increasing' | 'decreasing' | 'neutral';
  nextRelease: string;
}

export type WorkspaceTab = 'terminal' | 'matrix' | 'copilot' | 'strategies' | 'risk';
