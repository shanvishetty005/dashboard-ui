// src/components/workspace/chartRegistry.js

// ============================================
// CHART REGISTRY
// ============================================
// MASTER CONFIG FOR ALL AVAILABLE CHARTS
// ============================================

export const chartRegistry = {

  // ========================================
  // PRICE CHARTS
  // ========================================

  "price-line": {

    id: "price-line",

    type: "price-line",

    title: "Price Line",

    category: "price",

    description:
      "Real-time line trend of stock price",

    insight:
      "Track how the stock price moves minute-by-minute. Spot sudden jumps or dips at a glance.",

    mergeable: true,

    defaultVisible: true,

    source: "priceData",

    chartLibrary: "echarts",
  },

  "price-area": {

    id: "price-area",

    type: "price-area",

    title: "Price Area",

    category: "price",

    description:
      "Area visualization for price momentum",

    insight:
      "The filled area highlights bullish vs bearish pressure. Wider bands = higher volatility.",

    mergeable: true,

    defaultVisible: false,

    source: "priceData",

    chartLibrary: "echarts",
  },

  "price-scatter": {

    id: "price-scatter",

    type: "price-scatter",

    title: "Price Scatter",

    category: "price",

    description:
      "Scatter plot for price volatility",

    insight:
      "Each dot is a trade tick. Clusters show consolidation zones; outliers reveal unusual trades.",

    mergeable: true,

    defaultVisible: false,

    source: "priceData",

    chartLibrary: "echarts",
  },

  // ========================================
  // VOLUME CHARTS
  // ========================================

  "volume-bar": {

    id: "volume-bar",

    type: "volume-bar",

    title: "Volume Bar",

    category: "volume",

    description:
      "Trading volume distribution",

    insight:
      "Tall bars mean heavy trading activity. Compare bar heights to find when big players are active.",

    mergeable: true,

    defaultVisible: true,

    source: "volumeData",

    chartLibrary: "echarts",
  },

  "volume-area": {

    id: "volume-area",

    type: "volume-area",

    title: "Volume Area",

    category: "volume",

    description:
      "Volume flow intensity area graph",

    insight:
      "Smooth area shows volume trends over time. Rising area = increasing market interest.",

    mergeable: true,

    defaultVisible: false,

    source: "volumeData",

    chartLibrary: "echarts",
  },

  // ========================================
  // TRADE DISTRIBUTION
  // ========================================

  pie: {

    id: "pie",

    type: "pie",

    title: "Trade Distribution",

    category: "distribution",

    description:
      "Top traded stock distribution",

    insight:
      "See which stocks dominate the market. Larger slices = higher share of total trades.",

    mergeable: false,

    defaultVisible: false,

    source: "tradeDistribution",

    chartLibrary: "echarts",
  },

  // ========================================
  // FUTURE CANDLESTICK
  // ========================================

  candlestick: {

    id: "candlestick",

    type: "candlestick",

    title: "Candlestick",

    category: "advanced",

    description:
      "OHLC candlestick market analysis",

    insight:
      "Each candle shows open, high, low & close. Green = bullish, Red = bearish for that period.",

    mergeable: false,

    defaultVisible: false,

    source: "ohlcData",

    chartLibrary: "echarts",
  },

  // ========================================
  // HEATMAP
  // ========================================

  heatmap: {

    id: "heatmap",

    type: "heatmap",

    title: "Heatmap",

    category: "advanced",

    description:
      "Market intensity heat zones",

    insight:
      "Brighter cells = higher activity at that price & time. Find hotspots where action concentrates.",

    mergeable: false,

    defaultVisible: false,

    source: "heatmapData",

    chartLibrary: "echarts",
  },

  // ========================================
  // COMBINED CHART
  // ========================================

  "combined-chart": {

    id: "combined-chart",

    type: "combined-chart",

    title: "Merged Analytics",

    category: "fusion",

    description:
      "Merged price + volume analytics",

    insight:
      "Price and volume overlaid together. Correlate price moves with trading volume in one view.",

    mergeable: false,

    defaultVisible: false,

    source: "priceData + volumeData",

    chartLibrary: "plotly",
  },

  // ========================================
  // ALERT-DRIVEN CHARTS  (use /latest-alerts API)
  // ========================================

  "alert-timeline": {
    id: "alert-timeline",
    type: "alert-timeline",
    title: "Alert Timeline",
    category: "alerts",
    description:
      "Spike & drop alerts plotted on the price timeline",
    insight:
      "See exactly when alerts fired on the price chart. Triangles mark spikes (up) and drops (down).",
    mergeable: false,
    defaultVisible: false,
    source: "priceData + alerts",
    chartLibrary: "echarts",
  },

  "spike-drop": {
    id: "spike-drop",
    type: "spike-drop",
    title: "Spike vs Drop",
    category: "alerts",
    description:
      "Count comparison of SPIKE and DROP alerts",
    insight:
      "Compare alert counts by type. More spikes than drops? The stock may be trending up.",
    mergeable: false,
    defaultVisible: false,
    source: "alerts",
    chartLibrary: "echarts",
  },

  // ========================================
  // PRICE-DERIVED CHARTS
  // ========================================

  "moving-average": {
    id: "moving-average",
    type: "moving-average",
    title: "Price + Moving Avg",
    category: "price",
    description:
      "Price line with SMA(10) trend overlay",
    insight:
      "When price crosses above the SMA line, it hints at upward momentum. Below = weakness.",
    mergeable: true,
    defaultVisible: false,
    source: "priceData",
    chartLibrary: "echarts",
  },

  momentum: {
    id: "momentum",
    type: "momentum",
    title: "Price Momentum",
    category: "price",
    description:
      "Per-minute % price change (green = up, red = down)",
    insight:
      "Green bars = price rising, red = falling. Taller bars mean stronger moves that minute.",
    mergeable: false,
    defaultVisible: false,
    source: "priceData",
    chartLibrary: "echarts",
  },

  // ========================================
  // VOLUME-DERIVED CHARTS
  // ========================================

  "cumulative-volume": {
    id: "cumulative-volume",
    type: "cumulative-volume",
    title: "Cumulative Volume",
    category: "volume",
    description:
      "Running total of traded volume across the session",
    insight:
      "A steeper rise means more shares traded. Flat sections = quiet periods with low interest.",
    mergeable: true,
    defaultVisible: false,
    source: "volumeData",
    chartLibrary: "echarts",
  },

  // ========================================
  // MARKET STRUCTURE
  // ========================================

  "day-range": {
    id: "day-range",
    type: "day-range",
    title: "Day Range",
    category: "market",
    description:
      "Where current LTP sits between the day's low and high",
    insight:
      "Quickly see if the stock is near its daily high or low. Closer to high = bullish session.",
    mergeable: false,
    defaultVisible: false,
    source: "stockSummary",
    chartLibrary: "echarts",
  },
};