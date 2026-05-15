// const BASE_URL = "http://192.168.29.182:8080/api";
const BASE_URL = "http://localhost:8080/api";
// =========================================
// SAFE FETCH
// =========================================

const safeFetch = async (url) => {

  try {

    const res = await fetch(url);

    const text = await res.text();

    console.log("API URL:", url);
    console.log("RAW RESPONSE:", text);

    try {

      return JSON.parse(text);

    } catch (err) {

      console.error(
        "❌ NOT VALID JSON:",
        text
      );

      return null;
    }

  } catch (err) {

    console.error(
      "❌ FETCH FAILED:",
      err
    );

    return null;
  }
};

// =========================================
// STOCK SUMMARY
// =========================================

export const getStockSummary = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/stock-summary?symbol=${symbol}`
  );

  return data || {

    symbol: symbol,

    ltp: 0,

    open: 0,

    close: 0,

    high: 0,

    low: 0,

    changePercent: 0,

    volume: 0,

    totalTrades: 0,

    timestamp: null,
  };
};

// =========================================
// TOTAL TRADES
// =========================================

export const getTotalTrades = async () => {

  const data = await safeFetch(
    `${BASE_URL}/total-trades`
  );

  return data?.totalTrades || 0;
};

// =========================================
// TOTAL VOLUME
// =========================================

export const getTotalVolume = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/total-volume?symbol=${symbol}`
  );

  console.log(
    "TOTAL VOLUME:",
    data
  );

  // ✅ BACKEND RESPONSE
  // {
  //   "totalVolume": 324586
  // }

  return data?.totalVolume || 0;

  // ⚠️ IF BACKEND RETURNS:
  // { "volume": 324586 }
  //
  // then use:
  // return data?.volume || 0;
};

// =========================================
// LATEST PRICE
// =========================================

export const getLatestPrice = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/latest-price?symbol=${symbol}`
  );

  return data || {};
};

// =========================================
// PRICE TREND
// =========================================

export const getPriceTrend = async (
  symbol,
  month
) => {

  const data = await safeFetch(
    `${BASE_URL}/price-trend?symbol=${symbol}&month=${month}`
  );

  return data || [];
};

// =========================================
// VOLUME TREND
// =========================================

export const getVolumeTrend = async (
  symbol,
  month
) => {

  const data = await safeFetch(
    `${BASE_URL}/volume-trend?symbol=${symbol}&month=${month}`
  );

  return data || [];
};

// =========================================
// TRADE DISTRIBUTION
// =========================================

export const getTradeDistribution = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/trade-distribution?symbol=${symbol}`
  );

  return data || [];
};

// =========================================
// GET SYMBOLS
// =========================================

export const getSymbols = async () => {

  const data = await safeFetch(
    `${BASE_URL}/symbols`
  );

  return data || [];
};

// =========================================
// ALERTS
// =========================================

// TOTAL ALERTS
export const getTotalAlerts = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/total-alerts?symbol=${symbol}`
  );

  return data || {
    totalAlerts: 0
  };
};

// ALERTS TODAY
export const getAlertsToday = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/alerts-today?symbol=${symbol}`
  );

  return data || {
    alertsToday: 0
  };
};

// =========================================
// LATEST ALERTS
// =========================================

export const getLatestAlerts = async (
  type = ""
) => {

  let url =
    `${BASE_URL}/latest-alerts`;

  // FILTER BY ALERT TYPE
  if (type) {

    url += `?type=${type}`;
  }

  const data = await safeFetch(url);

  return data || [];
};

// =========================================
// ALERT TYPE COUNT
// =========================================

export const getAlertTypeCount = async (
  symbol
) => {

  const data = await safeFetch(
    `${BASE_URL}/alert-type-count?symbol=${symbol}`
  );

  return data || {
    spikeCount: 0,
    dropCount: 0,
  };
};



// =========================================
// VOLUME SPIKE ALERTS
// =========================================

export const getVolumeSpikeAlerts = async (
  symbol
) => {

  let url =
    `${BASE_URL}/volume-spike-alerts`;

  // Optional symbol filter
  if (symbol) {
    url += `?symbol=${symbol}`;
  }

  const data = await safeFetch(url);

  return data || {
    volumeSpikeAlerts: 0
  };
};



// =========================================
// CONFIG
// =========================================

export const getConfig = async () => {

  const data = await safeFetch(
    "http://192.168.29.251:8080/config"
  );

  return data || {};
};

export const updateConfig = async (
  configData
) => {

  try {

    const res = await fetch(
      "http://192.168.29.251:8080/updateConfig",
      {

        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          configData
        ),
      }
    );

    return await res.json();

  } catch (err) {

    console.error(
      "CONFIG UPDATE ERROR:",
      err
    );
  }
};