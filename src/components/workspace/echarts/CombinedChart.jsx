import React, { useState } from "react";
import Plot from "react-plotly.js";

function CombinedChart({
  priceData = [],
  volumeData = [],
  darkMode,
}) {

  const [showInfo, setShowInfo] = useState(false);

  // "both" = show all axes
  const [axisView, setAxisView] = useState("both");

  // =========================================
  // SAFE DATA
  // =========================================

  const safePrice =
    Array.isArray(priceData)
      ? priceData.slice(-10)
      : [];

  const safeVolume =
    Array.isArray(volumeData)
      ? volumeData.slice(-10)
      : [];

  // =========================================
  // FORMAT TIME
  // =========================================

  const formatTime = (time) => {

    if (!time) return "";

    return new Date(time)
      .toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
  };

  // =========================================
  // PRICE DATA
  // =========================================

  const priceX =
    safePrice.map((item) =>
      formatTime(item.time)
    );

  const priceY =
    safePrice.map(
      (item) =>
        Number(item.price || 0)
    );

  // =========================================
  // VOLUME DATA
  // =========================================

  const volumeX =
    safeVolume.map((item) =>
      formatTime(item.time)
    );

  const volumeY =
    safeVolume.map(
      (item) =>
        Number(item.volume || 0)
    );

  // =========================================
  // SPIKE & DROP DETECTION
  // =========================================

  const spikeX = [];
  const spikeY = [];

  const dropX = [];
  const dropY = [];

  for (let i = 1; i < priceY.length; i++) {

    const prev = priceY[i - 1];
    const curr = priceY[i];

    if (!prev || !curr) continue;

    const percent =
      ((curr - prev) / prev) * 100;

    // SPIKE
if (percent >= 2) {
  spikeX.push(priceX[i]);
  spikeY.push(curr);
}

// DROP
if (percent <= -2) {
  dropX.push(priceX[i]);
  dropY.push(curr);
}
  }

  // =========================================
  // MARKET INSIGHT LOGIC
  // =========================================

  const latestPrice =
    priceY[priceY.length - 1] || 0;

  const previousPrice =
    priceY[priceY.length - 2] || 0;

  const latestVolume =
    volumeY[volumeY.length - 1] || 0;

  const previousVolume =
    volumeY[volumeY.length - 2] || 0;

  const priceTrend =
    latestPrice > previousPrice;

  const volumeTrend =
    latestVolume > previousVolume;

  // =========================================
  // AI INSIGHT
  // =========================================

  let signal = "Neutral";

  let insight =
    "Waiting for stronger market confirmation.";

  if (
    priceTrend &&
    volumeTrend
  ) {

    signal = "Bullish";

    insight =
      "Price increasing with strong volume confirmation.";
  }

  else if (
    !priceTrend &&
    volumeTrend
  ) {

    signal = "Bearish";

    insight =
      "Selling pressure detected with rising volume.";
  }

  else if (
    priceTrend &&
    !volumeTrend
  ) {

    signal = "Weak Bullish";

    insight =
      "Price rising but volume support is weak.";
  }

  else if (
    !priceTrend &&
    !volumeTrend
  ) {

    signal = "Weak Bearish";

    insight =
      "Market decline with low participation.";
  }

  // =========================================
  // PLOTLY DATA
  // =========================================

  const priceOpacity =
    axisView === "volume" ? 0.18 : 1;

  const volumeOpacity =
    axisView === "price" ? 0.12 : 1;

  const chartData = [

    // PRICE LINE

    {
      x: priceX,

      y: priceY,

      type: "scatter",

      mode: "lines",

      name: "Price",

      line: {
        color:
          darkMode
            ? "#3b82f6"
            : "#2563eb",

        width: 3,

        shape: "spline",
      },

      opacity: priceOpacity,

      hovertemplate:
        "<b>%{x}</b><br>" +
        "Price: ₹%{y}<extra></extra>",

      xaxis: "x",

      yaxis: "y",
    },

    // SPIKE MARKERS

    {
      x: spikeX,

      y: spikeY,

      type: "scatter",

      mode: "markers",

      name: "Spike",

      marker: {
        symbol: "triangle-up",
        size: 14,
        color: "#22c55e",

        line: {
          color: "#16a34a",
          width: 1,
        },
      },

      hovertemplate:
        "<b>%{x}</b><br>" +
        "Spike: ₹%{y}<extra></extra>",

      xaxis: "x",

      yaxis: "y",
    },

    // DROP MARKERS

    {
      x: dropX,

      y: dropY,

      type: "scatter",

      mode: "markers",

      name: "Drop",

      marker: {
        symbol: "triangle-down",
        size: 14,
        color: "#ef4444",

        line: {
          color: "#dc2626",
          width: 1,
        },
      },

      hovertemplate:
        "<b>%{x}</b><br>" +
        "Drop: ₹%{y}<extra></extra>",

      xaxis: "x",

      yaxis: "y",
    },

    // VOLUME BARS

    {
      x: volumeX,

      y: volumeY,

      type: "bar",

      name: "Volume",

      marker: {

        color:
          darkMode
            ? "rgba(245,158,11,0.45)"
            : "rgba(245,158,11,0.6)",

        line: {

          color:
            darkMode
              ? "#f59e0b"
              : "#d97706",

          width: 1,
        },
      },

      opacity: volumeOpacity,

      hovertemplate:
        "<b>%{x}</b><br>" +
        "Volume: %{y}<extra></extra>",

      xaxis: "x2",

      yaxis: "y2",
    },
  ];

  // =========================================
  // LAYOUT
  // =========================================

  const gridColor =
    darkMode
      ? "rgba(255,255,255,0.06)"
      : "rgba(0,0,0,0.08)";

  const axisFont = {
    color:
      darkMode
        ? "#94a3b8"
        : "#475569",
    size: 11,
  };

  const showPriceAxes = axisView !== "volume";
  const showVolumeAxes = axisView !== "price";

  const layout = {

    autosize: true,

    margin: {
      l: showPriceAxes ? 70 : 30,
      r: showVolumeAxes ? 70 : 30,
      t: showVolumeAxes ? 40 : 20,
      b: showPriceAxes ? 50 : 25,
    },

    paper_bgcolor: "transparent",

    plot_bgcolor: "transparent",

    hovermode: "x unified",

    showlegend: true,

    legend: {
      orientation: "h",
      x: 1,
      xanchor: "right",
      y: 1.15,

      font: {
        color:
          darkMode
            ? "#e2e8f0"
            : "#1e293b",
      },
    },

    bargap: 0.25,

    font: {
      color:
        darkMode
          ? "#cbd5e1"
          : "#334155",
    },

    // X1
    xaxis: {

      visible: showPriceAxes,

      showgrid: false,

      zeroline: false,

      showline: showPriceAxes,

      side: "bottom",

      tickfont: axisFont,

      linecolor:
        darkMode
          ? "rgba(96,165,250,0.4)"
          : "rgba(37,99,235,0.4)",
    },

    // Y1
    yaxis: {

      visible: showPriceAxes,

      showgrid: showPriceAxes,

      gridcolor: gridColor,

      zeroline: false,

      tickfont: axisFont,

      tickprefix: showPriceAxes ? "₹ " : "",

      linecolor:
        darkMode
          ? "rgba(96,165,250,0.4)"
          : "rgba(37,99,235,0.4)",
    },

    // X2
    xaxis2: {

      visible: showVolumeAxes,

      overlaying: "x",

      side: "top",

      showgrid: false,

      zeroline: false,

      showline: showVolumeAxes,

      matches: "x",

      tickfont: axisFont,

      linecolor:
        darkMode
          ? "rgba(251,191,36,0.4)"
          : "rgba(217,119,6,0.4)",
    },

    // Y2
    yaxis2: {

      visible: showVolumeAxes,

      overlaying: "y",

      side: "right",

      showgrid: false,

      zeroline: false,

      tickfont: axisFont,

      rangemode: "tozero",

      linecolor:
        darkMode
          ? "rgba(251,191,36,0.4)"
          : "rgba(217,119,6,0.4)",
    },

    hoverlabel: {

      bgcolor:
        darkMode
          ? "#0f172a"
          : "#ffffff",

      bordercolor:
        darkMode
          ? "#334155"
          : "#cbd5e1",

      font: {
        color:
          darkMode
            ? "#ffffff"
            : "#0f172a",
      },
    },
  };

  return (

    <div
      className={`
        w-full
        rounded-2xl
        border
        transition-all
        duration-300

        ${
          darkMode
            ? `
              bg-[#071028]
              border-cyan-500/10
            `
            : `
              bg-white
              border-slate-200
            `
        }
      `}
    >

      {/* HEADER */}

      <div className="p-5">

        <div className="flex items-start justify-between">

          <div>

            <h2
              className={`
                text-2xl
                font-semibold

                ${
                  darkMode
                    ? "text-white"
                    : "text-slate-900"
                }
              `}
            >
              Fusion Analytics
            </h2>

            <p
              className={`
                text-sm
                mt-1

                ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }
              `}
            >
              Combined price and volume intelligence
            </p>

          </div>

          <div className="flex items-center gap-2">

            <div
              className={`
                px-4
                py-2
                rounded-xl
                text-sm
                font-semibold

                ${
                  signal === "Bullish"
                    ? `
                      bg-green-500/10
                      text-green-400
                    `
                    : signal === "Bearish"
                    ? `
                      bg-red-500/10
                      text-red-400
                    `
                    : `
                      bg-yellow-500/10
                      text-yellow-400
                    `
                }
              `}
            >
              {signal}
            </div>

          </div>

        </div>

      </div>

      {/* CHART */}

      <div className="px-2 pb-3">

        <Plot

          data={chartData}

          layout={layout}

          useResizeHandler={true}

          config={{

            responsive: true,

            displayModeBar: false,

            scrollZoom: true,
          }}

          style={{
            width: "100%",
            height: "420px",
          }}
        />

      </div>

      {/* EMPTY */}

      {safePrice.length === 0 && (

        <div
          className={`
            pb-5
            text-center
            text-sm

            ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }
          `}
        >
          Waiting for live analytics data...
        </div>
      )}

    </div>
  );
}

export default CombinedChart;