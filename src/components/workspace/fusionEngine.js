// src/components/workspace/fusionEngine.js

// ======================================================
// FUSION ENGINE
// ======================================================
// RESPONSIBLE FOR:
// 1. CHECKING IF CHARTS CAN MERGE
// 2. CREATING MERGED CHART CONFIG
// 3. GENERATING ANALYTICS INSIGHTS
// ======================================================



// ======================================================
// CHECK MERGE COMPATIBILITY
// ======================================================

export const canMergeCharts = (
  chartA,
  chartB
) => {

  if (!chartA || !chartB) {
    return false;
  }

  // SAME CHART NOT ALLOWED
  if (chartA.id === chartB.id) {
    return false;
  }

  // ONLY MERGEABLE CHARTS
  if (
    !chartA.mergeable ||
    !chartB.mergeable
  ) {
    return false;
  }

  return true;
};



// ======================================================
// GENERATE INSIGHTS
// ======================================================

export const generateInsights = ({
  priceData = [],
  volumeData = [],
}) => {

  // NO DATA
  if (
    priceData.length === 0 ||
    volumeData.length === 0
  ) {
    return {
      trend: "No Data",
      signal: "Waiting",
      confidence: 0,
      summary:
        "Waiting for live market data",
    };
  }

  // ==========================================
  // LATEST VALUES
  // ==========================================

  const latestPrice =
    priceData[
      priceData.length - 1
    ]?.price || 0;

  const previousPrice =
    priceData[
      priceData.length - 2
    ]?.price || latestPrice;

  const latestVolume =
    volumeData[
      volumeData.length - 1
    ]?.volume || 0;

  const previousVolume =
    volumeData[
      volumeData.length - 2
    ]?.volume || latestVolume;

  // ==========================================
  // PRICE CHANGE %
  // ==========================================

  const priceChange =
    previousPrice === 0
      ? 0
      : (
          (
            latestPrice -
            previousPrice
          ) /
          previousPrice
        ) * 100;

  // ==========================================
  // VOLUME CHANGE %
  // ==========================================

  const volumeChange =
    previousVolume === 0
      ? 0
      : (
          (
            latestVolume -
            previousVolume
          ) /
          previousVolume
        ) * 100;

  // ==========================================
  // DECISION LOGIC
  // ==========================================

  let trend = "Neutral";

  let signal = "Hold";

  let confidence = 50;

  let summary =
    "Market moving sideways";

  // BULLISH
  if (
    priceChange > 0 &&
    volumeChange > 0
  ) {

    trend = "Bullish";

    signal = "Buy";

    confidence = 82;

    summary =
      "Price rising with strong volume support";
  }

  // BEARISH
  else if (
    priceChange < 0 &&
    volumeChange > 0
  ) {

    trend = "Bearish";

    signal = "Sell";

    confidence = 79;

    summary =
      "Heavy selling pressure detected";
  }

  // WEAK UPTREND
  else if (
    priceChange > 0 &&
    volumeChange < 0
  ) {

    trend = "Weak Bullish";

    signal = "Caution";

    confidence = 61;

    summary =
      "Price increasing without strong participation";
  }

  // WEAK DOWNTREND
  else if (
    priceChange < 0 &&
    volumeChange < 0
  ) {

    trend = "Weak Bearish";

    signal = "Watch";

    confidence = 58;

    summary =
      "Low participation during price decline";
  }

  return {

    latestPrice,
    latestVolume,

    priceChange:
      Number(
        priceChange.toFixed(2)
      ),

    volumeChange:
      Number(
        volumeChange.toFixed(2)
      ),

    trend,
    signal,
    confidence,
    summary,
  };
};



// ======================================================
// CREATE FUSED CHART
// ======================================================

export const fuseCharts = ({

  chartA,
  chartB,

  priceData = [],
  volumeData = [],

}) => {

  // ==========================================
  // CHECK IF MERGE ALLOWED
  // ==========================================

  const valid =
    canMergeCharts(
      chartA,
      chartB
    );

  if (!valid) {
    return null;
  }

  // ==========================================
  // GENERATE INSIGHTS
  // ==========================================

  const insights =
    generateInsights({

      priceData,
      volumeData,
    });

  // ==========================================
  // PICK FUSION TYPE BASED ON CATEGORIES
  // ==========================================
  //   price + volume  -> combined-chart (price line + volume bars)
  //   price + price   -> price-area
  //   volume + volume -> volume-area
  //   anything else   -> combined-chart (safe fallback)

  const catA = chartA.category;
  const catB = chartB.category;

  let fusedType = "combined-chart";
  if (catA === "price" && catB === "price") {
    fusedType = "price-area";
  } else if (catA === "volume" && catB === "volume") {
    fusedType = "volume-area";
  }

  const fusedChart = {

    id:
      "fusion-" +
      Date.now(),

    type: fusedType,

    title:
      `${chartA.title} + ${chartB.title}`,

    mergeable: false,

    charts: [chartA.type, chartB.type],

    insights,

    createdAt:
      new Date().toISOString(),
  };

  return fusedChart;
};



// ======================================================
// REMOVE FUSED CHART
// ======================================================

export const removeFusion = (
  widgets,
  widgetId
) => {

  return widgets.filter(
    (widget) =>
      widget.id !== widgetId
  );
};



// ======================================================
// GET MERGEABLE CHARTS
// ======================================================

export const getMergeableCharts = (
  widgets = []
) => {

  return widgets.filter(
    (widget) =>
      widget.mergeable
  );
};



// ======================================================
// SORT CHARTS FOR DRAG & DROP
// ======================================================

export const reorderCharts = (
  widgets,
  startIndex,
  endIndex
) => {

  const result = Array.from(
    widgets
  );

  const [removed] =
    result.splice(
      startIndex,
      1
    );

  result.splice(
    endIndex,
    0,
    removed
  );

  return result;
};