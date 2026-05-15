import React, { memo } from "react";
import ReactECharts from "echarts-for-react";

/**
 * AreaChart
 * Generic area chart used by ChartWorkspace / ChartWidget for both
 * price-area and volume-area. Accepts a `data` array of objects.
 *
 * Props:
 *  - data: Array<{ time, price?, volume? }>
 *  - darkMode: boolean
 *  - title?: string
 *  - subtitle?: string
 *  - valueKey?: "price" | "volume"  (defaults to "price")
 *  - accent?: "cyan" | "amber"      (defaults to "cyan")
 */
function AreaChart({
  data = [],
  darkMode = true,
  title,
  subtitle,
  valueKey = "price",
  accent = "cyan",
}) {
  const isAmber = accent === "amber";
  const lineColor = isAmber ? "#f59e0b" : "#06b6d4";
  const fillTop = isAmber ? "rgba(245,158,11,0.45)" : "rgba(6,182,212,0.45)";
  const fillBottom = isAmber ? "rgba(245,158,11,0.02)" : "rgba(6,182,212,0.02)";

  // Build time-typed series data [timestamp, value] — ECharts auto-spaces ticks
  const seriesData = React.useMemo(() => {
    const arr = Array.isArray(data) ? data : [];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      const t = item?.time ? new Date(item.time).getTime() : null;
      const v = Number(item?.[valueKey]);
      if (t && !Number.isNaN(v)) out.push([t, v]);
    }
    return out;
  }, [data, valueKey]);

  // Compact y-axis labels for big volume numbers
  const yLabel = (v) => {
    const n = Number(v);
    const abs = Math.abs(n);
    if (abs >= 1e7) return `${(n / 1e7).toFixed(1)}Cr`;
    if (abs >= 1e5) return `${(n / 1e5).toFixed(1)}L`;
    if (abs >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return n;
  };

  const option = React.useMemo(() => ({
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
          const p = Array.isArray(params) ? params[0] : params;
          if (!p || !p.data) return "";
          const [ts, val] = p.data;
          const label = valueKey === "volume" ? "Volume" : "Price";
          const prefix = valueKey === "volume" ? "" : "₹";
          const time = new Date(ts).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          return `<div><strong>${time}</strong><br/>${label}: ${prefix}${valueKey === "volume" ? yLabel(val) : val}</div>`;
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
          new Date(v).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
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
        lineStyle: {
          color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
        },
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
        lineStyle: { width: 2, color: lineColor },
        areaStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: fillTop },
              { offset: 1, color: fillBottom },
            ],
          },
        },
        emphasis: { focus: "series" },
      },
    ],
    dataZoom: [{ type: "inside", throttle: 50 }],
  }), [seriesData, darkMode, valueKey, lineColor, fillTop, fillBottom]);

  const safeData = seriesData;

  const resolvedTitle =
    title || (valueKey === "volume" ? "Volume Area" : "Price Area");
  const resolvedSubtitle =
    subtitle ||
    (valueKey === "volume"
      ? "Volume momentum flow"
      : "Price momentum flow");

  return (
    <div
      className={`w-full rounded-2xl border overflow-hidden transition-all duration-300 ${
        darkMode
          ? "bg-[#071028] border-cyan-500/10"
          : "bg-white border-slate-200 shadow-sm"
      }`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2
              className={`text-xl font-semibold ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              {resolvedTitle}
            </h2>
            <p
              className={`text-sm mt-1 ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {resolvedSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full animate-pulse ${
                isAmber ? "bg-amber-400" : "bg-cyan-400"
              }`}
            />
            <span
              className={`text-xs font-medium ${
                isAmber
                  ? darkMode
                    ? "text-amber-400"
                    : "text-amber-600"
                  : darkMode
                  ? "text-cyan-400"
                  : "text-cyan-600"
              }`}
            >
              LIVE
            </span>
          </div>
        </div>
      </div>

      <ReactECharts
        option={option}
        notMerge={false}
        lazyUpdate={true}
        style={{ height: "350px", width: "100%" }}
      />

      {safeData.length === 0 && (
        <div
          className={`pb-5 text-center text-sm ${
            darkMode ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Waiting for live market data...
        </div>
      )}
    </div>
  );
}

export default memo(AreaChart);
