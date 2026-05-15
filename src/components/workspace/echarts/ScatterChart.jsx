import React, { memo } from "react";

import ReactECharts from "echarts-for-react";

function ScatterChart({

  data = [],

  darkMode,
}) {

  // =========================================
  // SAFE DATA
  // =========================================

  const safeData =
    Array.isArray(data)
      ? data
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
  // PROCESS DATA
  // =========================================

  const processed =
    safeData.map((item) => ({

      time:
        formatTime(item.time),

      price:
        Number(item.price || 0),

      volume:
        Number(item.volume || 0),
    }));

  // =========================================
  // SCATTER DATA
  // =========================================

  const scatterData =
    processed.map((item) => ({

      value: [

        item.time,

        item.price,

        item.volume,
      ],
    }));

  // =========================================
  // OPTION
  // =========================================

  const option = {

    backgroundColor:
      "transparent",

    tooltip: {

      trigger: "item",
      transitionDuration: 0,

      backgroundColor:
        darkMode
          ? "#0f172a"
          : "#ffffff",

      borderColor:
        darkMode
          ? "#334155"
          : "#cbd5e1",

      textStyle: {

        color:
          darkMode
            ? "#ffffff"
            : "#0f172a",
      },

      formatter: (params) => {

        const [
          time,
          price,
          volume,
        ] = params.value;

        return `

          <div>

            <strong>
              ${time}
            </strong>

            <br/>

            Price:
            ₹${price}

            <br/>

            Volume:
            ${volume}

          </div>
        `;
      },
    },

    grid: {

      top: 30,

      left: 50,

      right: 30,

      bottom: 50,
    },

    xAxis: {

      type: "category",

      axisLine: {

        lineStyle: {

          color:
            darkMode
              ? "#334155"
              : "#cbd5e1",
        },
      },

      axisLabel: {

        color:
          darkMode
            ? "#94a3b8"
            : "#475569",
      },

      splitLine: {
        show: false,
      },
    },

    yAxis: {

      type: "value",

      axisLine: {
        show: false,
      },

      axisLabel: {

        color:
          darkMode
            ? "#94a3b8"
            : "#475569",
      },

      splitLine: {

        lineStyle: {

          color:
            darkMode
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.06)",
        },
      },
    },

    series: [

      {

        type: "scatter",

        data: scatterData,

        symbolSize: (data) => {

          const volume =
            data[2];

          return Math.max(
            10,
            Math.min(
              volume / 20,
              40
            )
          );
        },

        itemStyle: {

          color:
            darkMode
              ? "#06b6d4"
              : "#0891b2",

          shadowBlur: 20,

          shadowColor:
            darkMode
              ? "rgba(6,182,212,0.45)"
              : "rgba(8,145,178,0.25)",

          opacity: 0.85,
        },

        emphasis: {

          focus: "series",

          scale: true,

          itemStyle: {

            borderColor:
              "#ffffff",

            borderWidth: 2,
          },
        },

        animationDuration:
          1400,

        animationEasing:
          "elasticOut",
      },
    ],

    dataZoom: [

      {
        type: "inside",
      },
    ],
  };

  // =========================================
  // UI
  // =========================================

  return (

    <div
      className={`
        w-full
        rounded-2xl
        border
        overflow-hidden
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
              shadow-sm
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
                text-xl
                font-semibold

                ${
                  darkMode
                    ? "text-white"
                    : "text-slate-900"
                }
              `}
            >
              Market Scatter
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
              Price vs volume volatility distribution
            </p>

          </div>

          {/* STATUS */}

          <div
            className="
              flex
              items-center
              gap-2
            "
          >

            <div
              className="
                w-2
                h-2
                rounded-full
                bg-cyan-400
                animate-pulse
              "
            />

            <span
              className={`
                text-xs
                font-medium

                ${
                  darkMode
                    ? "text-cyan-400"
                    : "text-cyan-600"
                }
              `}
            >
              ANALYTICS
            </span>

          </div>

        </div>

      </div>

      {/* CHART */}

      <ReactECharts

        option={option}

        notMerge={false}

        lazyUpdate={true}

        style={{

          height: "360px",

          width: "100%",
        }}
      />

      {/* EMPTY */}

      {safeData.length === 0 && (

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
          Waiting for scatter analytics data...
        </div>

      )}

    </div>
  );
}

export default memo(ScatterChart);