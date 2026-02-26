import { create } from 'zustand';

interface PriceData {
  price: number;
  volume: number;
  updatedAt: number;
}

interface MarketState {
  prices: Record<string, PriceData>;
  updatePrice: (symbol: string, price: number, volume: number) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  prices: {},
  updatePrice: (symbol, price, volume) =>
    set((state) => ({
      prices: {
        ...state.prices,
        [symbol]: { price, volume, updatedAt: Date.now() },
      },
    })),
}));
