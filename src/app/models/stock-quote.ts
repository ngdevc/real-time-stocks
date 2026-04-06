export interface StockQuotePayload {
  symbol: string;
  name: string;
  currentPrice: number;
  dayHigh: number;
  dayLow: number;
  week52High: number;
  week52Low: number;
  updatedAt: number;
}

export type PriceTrend = 'up' | 'down' | 'flat' | 'off';
