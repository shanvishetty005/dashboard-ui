import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Running total of traded volume across the session.
// Source: volumeData (per-minute downsampled).
function CumulativeVolumeChart({ volumeData = [], darkMode }) {
  const safe = Array.isArray(volumeData) ? volumeData : [];

  const fmt = (t) => {
    if (!t) return "";
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return String(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const option = useMemo(() => {
    const x = new Array(safe.length);
    const cum = new Array(safe.length);
    let total = 0;
    for (let i = 0; i < safe.length; i++) {
      total += Number(safe[i]?.volume) || 0;
      x[i] = fmt(safe[i]?.time);
      cum[i] = total;
    }

    const axisLabel = {
      color: darkMode ? "#94a3b8" : "#475569",
      fontSize: 11,
    };
    const axisLine = {
      lineStyle: { color: darkMode ? "#334155" : "#cbd5e1" },
    };

    const accent = darkMode ? "#f59e0b" : "#d97706";
    const accentSoft = darkMode
      ? "rgba(245,158,11,0.25)"
      : "rgba(217,119,6,0.25)";

    return {
      backgroundColor: "transparent",
      animation: false,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
        backgroundColor: darkMode ? "#071028" : "#ffffff",
        borderColor: darkMode ? "#164e63" : "#cbd5e1",
        textStyle: { color: darkMode ? "#e2e8f0" : "#0f172a" },
      },
      grid: { top: 24, left: 70, right: 24, bottom: 36, containLabel: true },
      xAxis: { type: "category", data: x, axisLabel, axisLine },
      yAxis: {
        type: "value",
        name: "Cumulative",
        nameTextStyle: { color: darkMode ? "#94a3b8" : "#475569" },
        axisLabel: {
          ...axisLabel,
          formatter: (v) => {
            const a = Math.abs(v);
            if (a >= 1e9) return (v / 1e9).toFixed(1) + "B";
            if (a >= 1e6) return (v / 1e6).toFixed(1) + "M";
            if (a >= 1e3) return (v / 1e3).toFixed(1) + "K";
            return String(v);
          },
        },
        axisLine,
        splitLine: {
          lineStyle: {
            color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          },
        },
      },
      series: [
        {
          name: "Cumulative Volume",
          type: "line",
          data: cum,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: accent, width: 2.5 },
          areaStyle: { color: accentSoft },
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
          Cumulative Volume
        </h2>
        <p
          className={`text-xs mt-0.5 ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Running total of traded shares across the session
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

export default memo(CumulativeVolumeChart);
