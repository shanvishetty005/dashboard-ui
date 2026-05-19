import { create } from "zustand";

export const useMarketStore = create((set) => ({

  // =========================
  // STATE
  // =========================

  priceData: [],
  volumeData: [],
  tradeDistribution: [],
  alerts: [],
  symbols: [],

  latestPrice: 0,
  totalTrades: 0,
  totalVolume: 0,

  // =========================
  // SETTERS
  // =========================

  setPriceData: (data) =>
    set({ priceData: data }),

  setVolumeData: (data) =>
    set({ volumeData: data }),

  setTradeDistribution: (data) =>
    set({ tradeDistribution: data }),

  setAlerts: (data) =>
    set({ alerts: data }),

  setSymbols: (data) =>
    set({ symbols: data }),

  setLatestPrice: (data) =>
    set({ latestPrice: data }),

  setTotalTrades: (data) =>
    set({ totalTrades: data }),

  setTotalVolume: (data) =>
    set({ totalVolume: data }),

}));