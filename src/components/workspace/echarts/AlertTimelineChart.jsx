import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Normalizes the raw alert type field to one of:
// SPIKE, DROP, VOLUME_SPIKE, PUMP_DUMP
// Matches the same logic as Alert.jsx so charts stay consistent.
function normalizeAlertType(alert) {
  const raw = (
    alert.errorType ||
    alert.alert_type ||
    alert.type ||
    ""
  ).toUpperCase();
  if (raw.includes("VOLUME_SPIKE")) return "VOLUME_SPIKE";
  if (raw.includes("SPIKE")) return "SPIKE";
  if (raw.includes("DROP")) return "DROP";
  if (raw.includes("PUMP") || raw.includes("DUMP")) return "PUMP_DUMP";
  return raw || "UNKNOWN";
}

// Plots the price line with SPIKE / DROP / VOLUME_SPIKE / PUMP_DUMP alert
// markers overlaid. Source: `priceData` + `alerts` from /latest-alerts.
function AlertTimelineChart({
  priceData = [],
  alerts = [],
  darkMode,
}) {
  const safePrice = Array.isArray(priceData) ? priceData : [];
  const safeAlerts = Array.isArray(alerts) ? alerts : [];

  const fmt = (t) => {
    if (!t) return "";
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return String(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const option = useMemo(() => {
    const xCats = safePrice.map((d) => fmt(d.time));
    const priceY = safePrice.map((d) => Number(d.price) || 0);

    const spikes = [];
    const drops = [];
    const volumeSpikes = [];
    const pumpDumps = [];

    safeAlerts.forEach((a) => {
      // Try multiple timestamp field names the backend might use
      const ts = a.timestamp || a.time || a.createdAt;
      if (!ts) return;
      const t = fmt(ts);
      // Use price or last traded price or priceChange as y value
      const p = Number(a.price || a.ltp || a.priceChange || 0);
      // If p is 0, try to find closest price from priceData based on time
      const yVal = p || findClosestPrice(t, xCats, priceY);

      const type = normalizeAlertType(a);
      if (type === "SPIKE") spikes.push([t, yVal]);
      else if (type === "DROP") drops.push([t, yVal]);
      else if (type === "VOLUME_SPIKE") volumeSpikes.push([t, yVal]);
      else if (type === "PUMP_DUMP") pumpDumps.push([t, yVal]);
    });

    function findClosestPrice(timeLabel, cats, prices) {
      const idx = cats.indexOf(timeLabel);
      if (idx >= 0) return prices[idx];
      // fallback: use last known price
      return prices.length > 0 ? prices[prices.length - 1] : 0;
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
      legend: {
        top: 4,
        textStyle: { color: darkMode ? "#cbd5e1" : "#334155" },
      },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
        backgroundColor: darkMode ? "#071028" : "#ffffff",
        borderColor: darkMode ? "#164e63" : "#cbd5e1",
        textStyle: { color: darkMode ? "#e2e8f0" : "#0f172a" },
      },
      grid: { top: 40, left: 56, right: 24, bottom: 40, containLabel: true },
      xAxis: {
        type: "category",
        data: xCats,
        axisLabel,
        axisLine,
      },
      yAxis: {
        type: "value",
        scale: true,
        name: "Price",
        axisLabel,
        axisLine,
        splitLine: {
          lineStyle: {
            color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          },
        },
      },
      series: [
        {
          name: "Price",
          type: "line",
          data: priceY,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: darkMode ? "#3b82f6" : "#2563eb",
            width: 2.5,
          },
          z: 2,
        },
        {
          name: "Spike",
          type: "scatter",
          data: spikes,
          symbol: "triangle",
          symbolSize: 14,
          itemStyle: { color: "#22c55e" },
          z: 4,
        },
        {
          name: "Drop",
          type: "scatter",
          data: drops,
          symbol: "triangle",
          symbolRotate: 180,
          symbolSize: 14,
          itemStyle: { color: "#ef4444" },
          z: 4,
        },
        {
          name: "Vol Spike",
          type: "scatter",
          data: volumeSpikes,
          symbol: "diamond",
          symbolSize: 12,
          itemStyle: { color: "#a855f7" },
          z: 4,
        },
        {
          name: "Pump/Dump",
          type: "scatter",
          data: pumpDumps,
          symbol: "rect",
          symbolSize: 10,
          itemStyle: { color: "#f59e0b" },
          z: 4,
        },
      ],
    };
  }, [safePrice, safeAlerts, darkMode]);

  const spikeCount = safeAlerts.filter((a) => {
    const t = normalizeAlertType(a);
    return t === "SPIKE" || t === "VOLUME_SPIKE";
  }).length;
  const dropCount = safeAlerts.filter((a) => normalizeAlertType(a) === "DROP").length;
  const totalAlerts = safeAlerts.length;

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
            Alert Timeline
          </h2>
          <p
            className={`text-xs mt-0.5 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Price line with spike & drop alert markers
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className={`px-2 py-1 rounded-md ${darkMode ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/20" : "bg-blue-50 text-blue-700 border border-blue-200"}`}>
            {totalAlerts} Total
          </span>
          <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
            ▲ {spikeCount} Spike
          </span>
          <span className="px-2 py-1 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/20">
            ▼ {dropCount} Drop
          </span>
        </div>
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

export default memo(AlertTimelineChart);
