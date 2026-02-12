export interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  previousPrice: number;
  changePercent: number;
  changeAbsolute: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

export interface PriceData {
  id: string;
  symbol: string;
  name: string;
  price: number;
  previousPrice: number;
  changePercent: number;
  changeAbsolute: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

export interface StatisticsData {
  symbol: string;
  movingAverage: number;
  volatility: number;
  priceHistory: number[];
}

export interface WorkerMessage {
  type: 'CALCULATE_STATISTICS' | 'STATISTICS_RESULT';
  payload?: {
    symbol: string;
    prices: number[];
    period?: number;
  };
}

export interface WorkerResponse {
  type: 'STATISTICS_RESULT';
  payload: StatisticsData;
}

export const CRYPTO_ASSETS_CONFIG: Omit<CryptoAsset, 'price' | 'previousPrice' | 'changePercent' | 'changeAbsolute' | 'timestamp'>[] = [
  {
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    volume24h: 28500000000,
    marketCap: 850000000000
  },
  {
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    volume24h: 15200000000,
    marketCap: 380000000000
  },
  {
    id: 'solana',
    symbol: 'SOL',
    name: 'Solana',
    volume24h: 2800000000,
    marketCap: 75000000000
  },
  {
    id: 'cardano',
    symbol: 'ADA',
    name: 'Cardano',
    volume24h: 980000000,
    marketCap: 35000000000
  },
  {
    id: 'binancecoin',
    symbol: 'BNB',
    name: 'Binance Coin',
    volume24h: 1850000000,
    marketCap: 92000000000
  }
];

export const INITIAL_PRICES: Record<string, number> = {
  'BTC': 43500.00,
  'ETH': 2280.00,
  'SOL': 105.50,
  'ADA': 0.58,
  'BNB': 315.75
};