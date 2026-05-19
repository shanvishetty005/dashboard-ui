import React, { useMemo } from "react";

import ReactECharts from "echarts-for-react";

function CandlestickChart({
  priceData = [],
  darkMode,
}) {

  const safeData = Array.isArray(priceData)
    ? priceData
    : [];

  // priceData is already bucketed per-minute by `downsamplePrice` and each
  // entry carries OHLC: { time, open, high, low, close, price }.
  // Plot those directly. Fall back to the mean `price` if OHLC is missing
  // (e.g. for raw / non-downsampled inputs).
  const { categoryData, values } = useMemo(() => {
    const cats = new Array(safeData.length);
    const vals = new Array(safeData.length);
    for (let i = 0; i < safeData.length; i++) {
      const item = safeData[i];
      if (!item?.time) {
        cats[i] = "";
        vals[i] = [0, 0, 0, 0];
        continue;
      }
      const t = new Date(item.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const fallback = Number(item.price) || 0;
      const open = Number(item.open ?? fallback);
      const close = Number(item.close ?? fallback);
      const high = Number(item.high ?? Math.max(open, close));
      const low = Number(item.low ?? Math.min(open, close));
      cats[i] = t;
      // ECharts candlestick order: [open, close, low, high]
      vals[i] = [open, close, low, high];
    }
    return { categoryData: cats, values: vals };
  }, [safeData]);

  // =========================================
  // OPTION
  // =========================================

  const option = {

    backgroundColor: "transparent",

    animation: true,

    tooltip: {
      trigger: "axis",

      axisPointer: {
        type: "cross",
      },

      backgroundColor: darkMode
        ? "#071028"
        : "#ffffff",

      borderColor: darkMode
        ? "#164e63"
        : "#cbd5e1",

      textStyle: {
        color: darkMode
          ? "#e2e8f0"
          : "#0f172a",
      },
    },

    grid: {
      left: "3%",
      right: "4%",
      bottom: "8%",
      top: "8%",
      containLabel: true,
    },

    xAxis: {
      type: "category",

      data: categoryData,

      boundaryGap: true,

      axisLine: {
        lineStyle: {
          color: darkMode
            ? "#334155"
            : "#cbd5e1",
        },
      },

      axisLabel: {
        color: darkMode
          ? "#94a3b8"
          : "#475569",
      },
    },

    yAxis: {
      scale: true,

      axisLine: {
        lineStyle: {
          color: darkMode
            ? "#334155"
            : "#cbd5e1",
        },
      },

      splitLine: {
        lineStyle: {
          color: darkMode
            ? "rgba(255,255,255,0.05)"
            : "rgba(0,0,0,0.06)",
        },
      },

      axisLabel: {
        color: darkMode
          ? "#94a3b8"
          : "#475569",
      },
    },

    series: [
      {
        name: "Price",

        type: "candlestick",

        data: values,

        itemStyle: {

          color: "#22c55e",

          color0: "#ef4444",

          borderColor: "#22c55e",

          borderColor0: "#ef4444",
        },

        emphasis: {
          scale: true,
        },

        animationDuration: 800,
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
        h-full
        rounded-2xl
        border
        p-4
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
      <div className="mb-4">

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
          Candlestick Analysis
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
          OHLC market structure visualization
        </p>

      </div>

      {/* CHART */}
      <ReactECharts

        option={option}

        notMerge={true}

        lazyUpdate={true}

        style={{
          height: "420px",
          width: "100%",
        }}
      />

      {/* EMPTY */}
      {safeData.length === 0 && (

        <p
          className={`
            text-sm
            mt-3

            ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }
          `}
        >
          No candlestick data available
        </p>
      )}
    </div>
  );
}

export default CandlestickChart;