import React, { useState } from "react";

import Plot from "react-plotly.js";

function CombinedChart({

  priceData = [],
  volumeData = [],

  darkMode,
}) {

  const [showInfo, setShowInfo] = useState(false);

  // "both" = show all 4 axes (X1·Y1 + X2·Y2 overlapped)
  // "price" = focus Price chart (X1·Y1 only); Volume axes hidden, bars dimmed
  // "volume" = focus Volume chart (X2·Y2 only); Price axes hidden, line dimmed
  const [axisView, setAxisView] = useState("both");

  // =========================================
  // SAFE DATA
  // =========================================

  const safePrice =
    Array.isArray(priceData)
      ? priceData.slice(-20)
      : [];

  const safeVolume =
    Array.isArray(volumeData)
      ? volumeData.slice(-20)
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

    // PRICE LINE (X1, Y1)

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
        "Price: \u20B9%{y}<extra></extra>",

      xaxis: "x",

      yaxis: "y",
    },

    // VOLUME BARS (X2, Y2)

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

  // Axis visibility driven by switcher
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

    paper_bgcolor:
      "transparent",

    plot_bgcolor:
      "transparent",

    hovermode:
      "x unified",

    showlegend: false,

    bargap: 0.25,

    font: {
      color:
        darkMode
          ? "#cbd5e1"
          : "#334155",
    },

    // X1 (Price chart X-axis) — bottom
    xaxis: {

      visible: showPriceAxes,

      showgrid: false,

      zeroline: false,

      showline: showPriceAxes,

      side: "bottom",

      tickfont: axisFont,

      title: showPriceAxes
        ? {
            text: "X1 \u2014 Time",
            font: {
              color:
                darkMode
                  ? "#60a5fa"
                  : "#2563eb",
              size: 11,
            },
          }
        : undefined,

      linecolor:
        darkMode
          ? "rgba(96,165,250,0.4)"
          : "rgba(37,99,235,0.4)",
    },

    // Y1 (Price chart Y-axis) — left
    yaxis: {

      visible: showPriceAxes,

      title: showPriceAxes
        ? {
            text: "Y1 \u2014 Price (\u20B9)",
            font: {
              color:
                darkMode
                  ? "#60a5fa"
                  : "#2563eb",
              size: 12,
            },
          }
        : undefined,

      showgrid: showPriceAxes,

      gridcolor: gridColor,

      zeroline: false,

      tickfont: axisFont,

      tickprefix: showPriceAxes ? "\u20B9 " : "",

      linecolor:
        darkMode
          ? "rgba(96,165,250,0.4)"
          : "rgba(37,99,235,0.4)",
    },

    // X2 (Volume chart X-axis) — top, overlays X1
    xaxis2: {

      visible: showVolumeAxes,

      overlaying: "x",

      side: "top",

      showgrid: false,

      zeroline: false,

      showline: showVolumeAxes,

      matches: "x",

      tickfont: axisFont,

      title: showVolumeAxes
        ? {
            text: "X2 \u2014 Time",
            font: {
              color:
                darkMode
                  ? "#fbbf24"
                  : "#d97706",
              size: 11,
            },
          }
        : undefined,

      linecolor:
        darkMode
          ? "rgba(251,191,36,0.4)"
          : "rgba(217,119,6,0.4)",
    },

    // Y2 (Volume chart Y-axis) — right, overlays Y1
    yaxis2: {

      visible: showVolumeAxes,

      overlaying: "y",

      side: "right",

      title: showVolumeAxes
        ? {
            text: "Y2 \u2014 Volume",
            font: {
              color:
                darkMode
                  ? "#fbbf24"
                  : "#d97706",
              size: 12,
            },
          }
        : undefined,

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

          {/* LEFT */}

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

          {/* SIGNAL + INFO */}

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

            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-label="Chart information"
              title="What does this chart mean?"
              className={`
                w-9
                h-9
                rounded-full
                flex
                items-center
                justify-center
                text-sm
                font-semibold
                border
                transition-all
                duration-200

                ${
                  showInfo
                    ? darkMode
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                      : "bg-cyan-100 text-cyan-700 border-cyan-300"
                    : darkMode
                      ? "bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800"
                      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                }
              `}
            >
              i
            </button>

          </div>

        </div>

        {/* INSIGHT */}

        <div
          className={`
            mt-5
            rounded-2xl
            p-4
            border

            ${
              darkMode
                ? `
                  bg-slate-900/60
                  border-cyan-500/10
                `
                : `
                  bg-slate-50
                  border-slate-200
                `
            }
          `}
        >

          <h3
            className={`
              text-sm
              font-semibold
              mb-1

              ${
                darkMode
                  ? "text-white"
                  : "text-slate-900"
              }
            `}
          >
            AI Market Insight
          </h3>

          <p
            className={`
              text-sm

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }
            `}
          >
            {insight}
          </p>

        </div>

        {/* INFO PANEL (toggle via "i") */}

        {showInfo && (
          <div
            className={`
              mt-4
              rounded-2xl
              p-4
              border

              ${
                darkMode
                  ? "bg-cyan-500/5 border-cyan-500/20"
                  : "bg-cyan-50 border-cyan-200"
              }
            `}
          >

            <div className="flex items-start justify-between gap-3 mb-3">
              <h3
                className={`
                  text-sm
                  font-semibold

                  ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }
                `}
              >
                How to read this chart
              </h3>

              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className={`
                  text-xs
                  font-medium

                  ${
                    darkMode
                      ? "text-slate-400 hover:text-slate-200"
                      : "text-slate-500 hover:text-slate-800"
                  }
                `}
              >
                Hide
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">

              <div
                className={`
                  rounded-xl
                  p-3
                  border

                  ${
                    darkMode
                      ? "bg-slate-900/50 border-slate-700/50"
                      : "bg-white border-slate-200"
                  }
                `}
              >
                <p
                  className={`
                    uppercase
                    tracking-wider
                    font-semibold
                    mb-1

                    ${
                      darkMode
                        ? "text-slate-400"
                        : "text-slate-500"
                    }
                  `}
                >
                  X Axis
                </p>
                <p
                  className={
                    darkMode
                      ? "text-slate-200"
                      : "text-slate-800"
                  }
                >
                  Time (last 20 ticks). Each label is the timestamp of a market sample.
                </p>
              </div>

              <div
                className={`
                  rounded-xl
                  p-3
                  border

                  ${
                    darkMode
                      ? "bg-slate-900/50 border-slate-700/50"
                      : "bg-white border-slate-200"
                  }
                `}
              >
                <p
                  className={`
                    uppercase
                    tracking-wider
                    font-semibold
                    mb-1

                    ${
                      darkMode
                        ? "text-blue-300"
                        : "text-blue-700"
                    }
                  `}
                >
                  Top Y Axis &mdash; Price (&#8377;)
                </p>
                <p
                  className={
                    darkMode
                      ? "text-slate-200"
                      : "text-slate-800"
                  }
                >
                  Last traded price per tick. Rising line = upward momentum.
                </p>
              </div>

              <div
                className={`
                  rounded-xl
                  p-3
                  border

                  ${
                    darkMode
                      ? "bg-slate-900/50 border-slate-700/50"
                      : "bg-white border-slate-200"
                  }
                `}
              >
                <p
                  className={`
                    uppercase
                    tracking-wider
                    font-semibold
                    mb-1

                    ${
                      darkMode
                        ? "text-amber-300"
                        : "text-amber-700"
                    }
                  `}
                >
                  Bottom Y Axis &mdash; Volume
                </p>
                <p
                  className={
                    darkMode
                      ? "text-slate-200"
                      : "text-slate-800"
                  }
                >
                  Shares traded per tick. Tall bars = high participation / conviction.
                </p>
              </div>

            </div>

            <div
              className={`
                mt-3
                rounded-xl
                p-3
                border
                text-xs
                leading-relaxed

                ${
                  darkMode
                    ? "bg-slate-900/40 border-slate-700/50 text-slate-300"
                    : "bg-white border-slate-200 text-slate-700"
                }
              `}
            >
              <p
                className={`
                  font-semibold
                  mb-1

                  ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }
                `}
              >
                How the fusion helps decisions
              </p>
              <ul className="space-y-1 list-disc pl-4">
                <li>
                  <span className="text-emerald-400 font-semibold">Bullish</span>: price &uarr; with volume &uarr; &mdash; trend has conviction.
                </li>
                <li>
                  <span className="text-rose-400 font-semibold">Bearish</span>: price &darr; with volume &uarr; &mdash; active selling pressure.
                </li>
                <li>
                  <span className="text-yellow-400 font-semibold">Weak Bullish</span>: price &uarr; with volume &darr; &mdash; rally lacks support, treat with caution.
                </li>
                <li>
                  <span className="text-yellow-400 font-semibold">Weak Bearish</span>: price &darr; with volume &darr; &mdash; drift, low participation.
                </li>
              </ul>
            </div>

          </div>
        )}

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