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

    mergeable: false,

    defaultVisible: false,

    source: "priceData + volumeData",

    chartLibrary: "plotly",
  },
};