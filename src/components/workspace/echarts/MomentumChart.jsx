import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Bars showing the per-bucket % change in price.
// Source: priceData (per-minute downsampled). Green for up, red for down.
function MomentumChart({ priceData = [], darkMode }) {
  const safe = Array.isArray(priceData) ? priceData : [];

  const fmt = (t) => {
    if (!t) return "";
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return String(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const option = useMemo(() => {
    const x = [];
    const data = [];
    for (let i = 1; i < safe.length; i++) {
      const prev = Number(safe[i - 1]?.price);
      const curr = Number(safe[i]?.price);
      if (!prev || !curr) continue;
      const pct = ((curr - prev) / prev) * 100;
      x.push(fmt(safe[i].time));
      data.push({
        value: +pct.toFixed(3),
        itemStyle: {
          color: pct >= 0 ? "#22c55e" : "#ef4444",
          borderRadius: pct >= 0 ? [3, 3, 0, 0] : [0, 0, 3, 3],
        },
      });
    }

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
        valueFormatter: (v) => (v == null ? "-" : `${v.toFixed(3)}%`),
      },
      grid: { top: 24, left: 56, right: 24, bottom: 36, containLabel: true },
      xAxis: { type: "category", data: x, axisLabel, axisLine },
      yAxis: {
        type: "value",
        name: "% change",
        nameTextStyle: { color: darkMode ? "#94a3b8" : "#475569" },
        axisLabel: { ...axisLabel, formatter: "{value}%" },
        axisLine,
        splitLine: {
          lineStyle: {
            color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          },
        },
      },
      series: [
        {
          name: "Δ %",
          type: "bar",
          data,
          barMaxWidth: 16,
        },
      ],
    };
  }, [safe, darkMode]);

  return (
    <div
      className={`w-full h-full rounded-2xl border p-4 ${
        darkMode
          ? "bg-[#071028] border-cyan-500/10"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="mb-3">
        <h2
          className={`text-lg font-semibold ${
            darkMode ? "text-white" : "text-slate-900"
          }`}
        >
          Price Momentum
        </h2>
        <p
          className={`text-xs mt-0.5 ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Per-minute % change &mdash; positive bars in green, negative in red
        </p>
      </div>

      <ReactECharts
        option={option}
        notMerge={true}
        lazyUpdate={true}
        style={{ height: "380px", width: "100%" }}
      />
    </div>
  );
}

export default memo(MomentumChart);
