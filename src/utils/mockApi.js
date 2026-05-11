import { mockData } from "../data/mockData";
import { mockAlerts } from "../data/mockAlerts";

// PRICE TREND
export const getPriceTrend = async () => {
  return mockData;
};

// VOLUME TREND
export const getVolumeTrend = async () => {
  return mockData;
};

// TRADE DISTRIBUTION
export const getTradeDistribution = async () => {
  return [
    { name: "AAPL", value: 40 },
    { name: "TSLA", value: 30 },
    { name: "GOOG", value: 30 },
  ];
};

// TOTAL TRADES
export const getTotalTrades = async () => {
  return 1151;
};

// TOTAL VOLUME
export const getTotalVolume = async () => {
  return 324586;
};

// LATEST PRICE
export const getLatestPrice = async () => ({
  price:
    mockData[mockData.length - 1]?.price || 0,
});

// SYMBOLS
export const getSymbols = async () => [
  "AAPL",
  "TSLA",
  "BSE",
  "INFY",
  "TCS",
  "RELIANCE",
  "GOOG",
  "MSFT",
  "NFLX",
];

// LATEST ALERTS
export const getLatestAlerts = async () => {
  return mockAlerts.alerts;
};

// TOTAL ALERTS
export const getTotalAlerts = async () => {
  return mockAlerts.totalAlerts;
};

// ALERTS TODAY
export const getAlertsToday = async () => {
  return mockAlerts.alertsToday;
};

// =====================================
// STOCK SUMMARY
// =====================================

export const getStockSummary = async (symbol) => {

  return {
    symbol: symbol || "AAPL",

    ltp: 56,

    open: 48,

    close: 52,

    high: 61,

    low: 44,

    changePercent: 7.6,

    volume: 324586,

    totalTrades: 1151,

    timestamp: new Date().toISOString(),
  };
};

// =====================================
// ALERT TYPE COUNT
// =====================================

export const getAlertTypeCount = async () => {

  const spikeCount =
    mockAlerts.alerts.filter(
      (a) => a.alert_type === "SPIKE"
    ).length;

  const dropCount =
    mockAlerts.alerts.filter(
      (a) => a.alert_type === "DROP"
    ).length;

  return [

    {
      errorType: "VOLUME_SPIKE",

      count: spikeCount,
    },

    {
      errorType: "PUMP_DUMP",

      count: dropCount,
    },
  ];
};