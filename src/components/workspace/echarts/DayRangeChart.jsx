import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Visualizes the day's price range from /stock-summary:
//   low ----------●---------- high
// where ● is the current LTP. Helps you see how stretched the price is
// inside the day's range at a glance.
function DayRangeChart({ stockSummary, darkMode }) {
  const summary = stockSummary || {};

  const low = Number(summary.low) || 0;
  const high = Number(summary.high) || 0;
  const ltp = Number(summary.ltp) || 0;
  const open = Number(summary.open) || 0;
  const close = Number(summary.close) || 0;

  const hasRange = high > low;
  const positionPct = hasRange
    ? Math.max(0, Math.min(100, ((ltp - low) / (high - low)) * 100))
    : 0;

  const option = useMemo(() => {
    const axisLabel = {
      color: darkMode ? "#94a3b8" : "#475569",
      fontSize: 11,
    };
    const axisLine = {
      lineStyle: { color: darkMode ? "#334155" : "#cbd5e1" },
    };

    return {
      backgroundColor: "transparent",
      animation: false,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: darkMode ? "#071028" : "#ffffff",
        borderColor: darkMode ? "#164e63" : "#cbd5e1",
        textStyle: { color: darkMode ? "#e2e8f0" : "#0f172a" },
        valueFormatter: (v) => `\u20B9 ${Number(v).toFixed(2)}`,
      },
      grid: { top: 24, left: 90, right: 30, bottom: 36, containLabel: true },
      xAxis: {
        type: "value",
        scale: true,
        axisLabel: { ...axisLabel, formatter: (v) => `\u20B9${v}` },
        axisLine,
        splitLine: {
          lineStyle: {
            color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          },
        },
      },
      yAxis: {
        type: "category",
        data: ["Day Range"],
        axisLabel: { ...axisLabel, fontWeight: 600 },
        axisLine,
      },
      series: [
        // Range track: low -> high
        {
          name: "Range",
          type: "bar",
          stack: "range",
          data: [low],
          itemStyle: { color: "transparent" },
          emphasis: { disabled: true },
          tooltip: { show: false },
        },
        {
          name: "Day Range",
          type: "bar",
          stack: "range",
          data: [Math.max(0, high - low)],
          barWidth: 22,
          itemStyle: {
            color: darkMode
              ? "rgba(59,130,246,0.35)"
              : "rgba(37,99,235,0.35)",
            borderRadius: 6,
          },
          tooltip: {
            valueFormatter: () => `Low \u20B9${low}  \u2192  High \u20B9${high}`,
          },
        },
        // LTP marker
        {
          name: "LTP",
          type: "scatter",
          data: [[ltp, "Day Range"]],
          symbol: "circle",
          symbolSize: 18,
          itemStyle: {
            color: "#22c55e",
            borderColor: darkMode ? "#0f172a" : "#ffffff",
            borderWidth: 3,
            shadowBlur: 12,
            shadowColor: "rgba(34,197,94,0.6)",
          },
          z: 5,
        },
        // Open marker
        {
          name: "Open",
          type: "scatter",
          data: [[open, "Day Range"]],
          symbol: "rect",
          symbolSize: [3, 22],
          itemStyle: { color: "#f59e0b" },
          z: 4,
        },
        // Close marker
        {
          name: "Close",
          type: "scatter",
          data: [[close, "Day Range"]],
          symbol: "rect",
          symbolSize: [3, 22],
          itemStyle: { color: "#a855f7" },
          z: 4,
        },
      ],
    };
  }, [low, high, ltp, open, close, darkMode]);

  return (
    <div
      className={`w-full h-full rounded-2xl border p-4 ${
        darkMode
          ? "bg-[#071028] border-cyan-500/10"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2
            className={`text-lg font-semibold ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Day Range
          </h2>
          <p
            className={`text-xs mt-0.5 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Current LTP within today&apos;s low &mdash; high band
          </p>
        </div>
        <div
          className={`text-xs px-2 py-1 rounded-md border ${
            darkMode
              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {positionPct.toFixed(0)}% of range
        </div>
      </div>

      <div
        className={`grid grid-cols-3 gap-2 mb-3 text-xs ${
          darkMode ? "text-slate-300" : "text-slate-700"
        }`}
      >
        <div
          className={`rounded-lg px-3 py-2 border ${
            darkMode
              ? "bg-slate-900/50 border-cyan-500/10"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-70">
            Low
          </div>
          <div className="font-semibold">&#8377; {low.toFixed(2)}</div>
        </div>
        <div
          className={`rounded-lg px-3 py-2 border ${
            darkMode
              ? "bg-slate-900/50 border-cyan-500/10"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-70">
            LTP
          </div>
          <div className="font-semibold text-emerald-400">
            &#8377; {ltp.toFixed(2)}
          </div>
        </div>
        <div
          className={`rounded-lg px-3 py-2 border ${
            darkMode
              ? "bg-slate-900/50 border-cyan-500/10"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-70">
            High
          </div>
          <div className="font-semibold">&#8377; {high.toFixed(2)}</div>
        </div>
      </div>

      <ReactECharts
        option={option}
        notMerge={true}
        lazyUpdate={true}
        style={{ height: "240px", width: "100%" }}
      />

      <div
        className={`flex items-center gap-4 mt-2 text-[11px] ${
          darkMode ? "text-slate-400" : "text-slate-500"
        }`}
      >
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          LTP
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1 h-3 bg-amber-500" />
          Open
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1 h-3 bg-purple-500" />
          Close
        </span>
      </div>
    </div>
  );
}

export default memo(DayRangeChart);
