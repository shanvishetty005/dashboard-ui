import React, { memo } from "react";

import ReactECharts from "echarts-for-react";

function PieChart({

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
  // SORT + TOP 5
  // =========================================

  const sorted =
    [...safeData]
      .sort(
        (a, b) =>
          b.count - a.count
      );

  const topData =
    sorted.slice(0, 5);

  // =========================================
  // ECHART DATA
  // =========================================

  const chartData =
    topData.map((item) => ({

      name:
        item.symbol,

      value:
        item.count,
    }));

  // =========================================
  // COLORS
  // =========================================

  const colors = [

    "#3b82f6",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#a855f7",
  ];

  // =========================================
  // OPTION
  // =========================================

  const option = {

    backgroundColor:
      "transparent",

    color: colors,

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

      formatter:
        "{b}<br/>Trades: {c}<br/>({d}%)",
    },

    legend: {

      orient: "vertical",

      right: 10,

      top: "center",

      icon: "circle",

      textStyle: {

        color:
          darkMode
            ? "#94a3b8"
            : "#475569",

        fontSize: 12,
      },
    },

    series: [

      {

        name:
          "Trade Distribution",

        type: "pie",

        radius: [
          "45%",
          "72%",
        ],

        center: [
          "38%",
          "50%",
        ],

        avoidLabelOverlap:
          true,

        padAngle: 2,

        itemStyle: {

          borderRadius: 8,

          borderColor:
            darkMode
              ? "#071028"
              : "#ffffff",

          borderWidth: 3,
        },

        label: {

          show: false,
        },

        emphasis: {

          scale: true,

          scaleSize: 8,

          label: {

            show: true,

            fontSize: 14,

            fontWeight: "bold",

            color:
              darkMode
                ? "#ffffff"
                : "#0f172a",
          },

          itemStyle: {

            shadowBlur: 20,

            shadowColor:
              "rgba(0,0,0,0.35)",
          },
        },

        labelLine: {

          show: false,
        },

        data: chartData,

        animationType:
          "scale",

        animationDuration:
          1200,

        animationEasing:
          "elasticOut",
      },
    ],

    graphic: [

      {

        type: "text",

        left: "38%",

        top: "46%",

        style: {

          text:
            "Trades",

          textAlign:
            "center",

          fill:
            darkMode
              ? "#94a3b8"
              : "#475569",

          fontSize: 15,

          fontWeight: 600,
        },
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
        p-5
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

      <div className="mb-5">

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
              Trade Distribution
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
              Top traded market symbols
            </p>

          </div>

          {/* LIVE */}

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
                bg-green-400
                animate-pulse
              "
            />

            <span
              className={`
                text-xs
                font-medium

                ${
                  darkMode
                    ? "text-green-400"
                    : "text-green-600"
                }
              `}
            >
              LIVE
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

          width: "100%",

          height: "360px",
        }}
      />

      {/* EMPTY */}

      {safeData.length === 0 && (

        <div
          className={`
            text-center
            text-sm
            mt-2

            ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }
          `}
        >
          Waiting for trade distribution data...
        </div>

      )}

    </div>
  );
}

export default memo(PieChart);