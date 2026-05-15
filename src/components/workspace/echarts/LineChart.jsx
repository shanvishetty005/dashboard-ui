import React, { memo, useMemo } from "react";

import ReactECharts from "echarts-for-react";
import {
  useMarketStore,
} from "../../../store/marketStore";

function LineChart({
  data,
  darkMode,
}) {

  // =========================================
  // STORE (fallback)
  // =========================================

  const { priceData: storePriceData } = useMarketStore();

  // =========================================
  // SAFE DATA — prefer prop, fall back to store
  // =========================================

  const source = Array.isArray(data) && data.length > 0
    ? data
    : Array.isArray(storePriceData)
    ? storePriceData
    : [];

  const safeData = source;
      

  // =========================================
  // PROCESS DATA -> [timestamp, value] pairs (memoized)
  // =========================================

  const seriesData = useMemo(() => {
    const out = [];
    for (let i = 0; i < safeData.length; i++) {
      const it = safeData[i];
      const t = it?.time ? new Date(it.time).getTime() : null;
      const v = Number(it?.price);
      if (t && !Number.isNaN(v)) out.push([t, v]);
    }
    return out;
  }, [safeData]);














  // =========================================
  // ECHART OPTION
  // =========================================

  const option = useMemo(() => ({
    backgroundColor: "transparent",
    animation: false,
    tooltip: {
      trigger: "axis",
      transitionDuration: 0,
      axisPointer: { type: "line", animation: false },
      backgroundColor: darkMode ? "#0f172a" : "#ffffff",
      borderColor: darkMode ? "#334155" : "#cbd5e1",
      textStyle: { color: darkMode ? "#ffffff" : "#0f172a" },
      formatter: (params) => {
        try {
          const point = Array.isArray(params) ? params[0] : params;
          if (!point || !point.data) return "";
          const [ts, val] = point.data;
          const time = new Date(ts).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          return `<div><strong>${time}</strong><br/>Price: ₹${val}</div>`;
        } catch {
          return "";
        }
      },
    },
    grid: { top: 20, left: 12, right: 20, bottom: 30, containLabel: true },
    xAxis: {
      type: "time",
      boundaryGap: false,
      axisLine: { lineStyle: { color: darkMode ? "#334155" : "#cbd5e1" } },
      axisLabel: {
        color: darkMode ? "#94a3b8" : "#475569",
        hideOverlap: true,
        formatter: (v) =>
          new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: "value",
      scale: true,
      splitNumber: 4,
      axisLine: { show: false },
      axisLabel: { color: darkMode ? "#94a3b8" : "#475569" },
      splitLine: {
        lineStyle: { color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)" },
      },
    },
    series: [
      {
        data: seriesData,
        type: "line",
        smooth: true,
        showSymbol: false,
        sampling: "lttb",
        progressive: 500,
        progressiveThreshold: 1000,
        lineStyle: { width: 2, color: "#3b82f6" },
        areaStyle: {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(59,130,246,0.35)" },
              { offset: 1, color: "rgba(59,130,246,0.02)" },
            ],
          },
        },
        emphasis: { focus: "series" },
      },
    ],
    dataZoom: [{ type: "inside", throttle: 50 }],
  }), [seriesData, darkMode]);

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

        <div className="flex items-center justify-between">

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
              Price Trend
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
              Real-time stock price analytics
            </p>

          </div>

          {/* LIVE INDICATOR */}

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
          height: "350px",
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
          Waiting for live market data...
        </div>
      )}

    </div>
  );
}

export default memo(LineChart);