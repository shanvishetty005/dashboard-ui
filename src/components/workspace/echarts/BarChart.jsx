import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import {
  useMarketStore,
} from "../../../store/marketStore";
function BarChart({
  data,
  darkMode = true,
  title = "Volume Analysis",
}) {

  // STORE (fallback)
  const { volumeData: storeVolumeData } = useMarketStore();

  // SAFE DATA — prefer prop, fall back to store
  const safeData = Array.isArray(data) && data.length > 0
    ? data
    : Array.isArray(storeVolumeData)
    ? storeVolumeData
    : [];

  // PROCESS -> [timestamp, value] (memoized)
  const seriesData = useMemo(() => {
    const out = [];
    for (let i = 0; i < safeData.length; i++) {
      const it = safeData[i];
      const t = it?.time ? new Date(it.time).getTime() : null;
      const v = Number(it?.volume);
      if (t && !Number.isNaN(v)) out.push([t, v]);
    }
    return out;
  }, [safeData]);

  const yLabel = (v) => {
    const n = Number(v);
    const abs = Math.abs(n);
    if (abs >= 1e7) return `${(n / 1e7).toFixed(1)}Cr`;
    if (abs >= 1e5) return `${(n / 1e5).toFixed(1)}L`;
    if (abs >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return n;
  };

  // ECHART OPTION
  const option = useMemo(() => ({
    backgroundColor: "transparent",
    animation: false,
    tooltip: {
      trigger: "axis",
      transitionDuration: 0,
      backgroundColor: darkMode ? "#0f172a" : "#ffffff",
      borderColor: darkMode ? "#334155" : "#cbd5e1",
      textStyle: { color: darkMode ? "#e2e8f0" : "#0f172a" },
      axisPointer: { type: "shadow", animation: false },
      formatter: (params) => {
        try {
          const p = Array.isArray(params) ? params[0] : params;
          if (!p || !p.data) return "";
          const [ts, val] = p.data;
          const time = new Date(ts).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          return `<div><strong>${time}</strong><br/>Volume: ${yLabel(val)}</div>`;
        } catch {
          return "";
        }
      },
    },
    grid: { top: 20, left: 12, right: 16, bottom: 30, containLabel: true },
    xAxis: {
      type: "time",
      boundaryGap: true,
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
      axisLabel: {
        color: darkMode ? "#94a3b8" : "#475569",
        formatter: (v) => yLabel(v),
      },
      splitLine: {
        lineStyle: { color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)" },
      },
    },
    series: [
      {
        name: "Volume",
        type: "bar",
        data: seriesData,
        large: true,
        largeThreshold: 200,
        sampling: "lttb",
        progressive: 500,
        progressiveThreshold: 1000,
        itemStyle: {
          borderRadius: [3, 3, 0, 0],
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: darkMode ? "#fbbf24" : "#f59e0b" },
              { offset: 1, color: darkMode ? "#b45309" : "#d97706" },
            ],
          },
        },
        emphasis: { focus: "series" },
      },
    ],
    dataZoom: [{ type: "inside", throttle: 50 }],
  }), [seriesData, darkMode]);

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
          {title}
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
          Real-time volume analytics
        </p>

      </div>

      {/* CHART */}
      <ReactECharts
        option={option}

        style={{
          height: "350px",
          width: "100%",
        }}

        notMerge={false}

        lazyUpdate={true}
      />

      {/* EMPTY STATE */}
      {safeData.length === 0 && (

        <p
          className={`
            text-sm
            mt-2

            ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }
          `}
        >
          No volume data available
        </p>
      )}
    </div>
  );
}

export default memo(BarChart);