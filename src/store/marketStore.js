// src/store/marketStore.js

import { create } from "zustand";

export const useMarketStore = create((set) => ({

  // =========================================
  // MARKET DATA
  // =========================================

  stockSummary: {},

  priceData: [],

  volumeData: [],

  tradeDistribution: [],

  alerts: [],

  symbols: [],

  latestPrice: {},

  totalTrades: 0,

  totalVolume: 0,

  alertCounts: {
    spikeCount: 0,
    dropCount: 0,
  },

  // =========================================
  // DASHBOARD STATE
  // =========================================

  selectedSymbol: "RELIANCE",

  selectedMonth: "2024-01",

  loading: false,

  error: null,

  // =========================================
  // WIDGET STATE
  // =========================================

  widgets: [],

  layout: [],

  // =========================================
  // ACTIONS
  // =========================================

  setStockSummary: (data) =>
    set({ stockSummary: data }),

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

  setAlertCounts: (data) =>
    set({ alertCounts: data }),

  setSelectedSymbol: (symbol) =>
    set({ selectedSymbol: symbol }),

  setSelectedMonth: (month) =>
    set({ selectedMonth: month }),

  setLoading: (value) =>
    set({ loading: value }),

  setError: (value) =>
    set({ error: value }),

  // =========================================
  // WIDGET ACTIONS
  // =========================================

  setWidgets: (widgets) =>
    set({ widgets }),

  addWidget: (widget) =>
    set((state) => ({
      widgets: [
        ...state.widgets,
        widget,
      ],
    })),

  removeWidget: (id) =>
    set((state) => ({
      widgets:
        state.widgets.filter(
          (w) => w.id !== id
        ),
    })),

  setLayout: (layout) =>
    set({ layout }),

}));