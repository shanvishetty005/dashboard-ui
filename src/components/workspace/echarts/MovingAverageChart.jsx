import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Renders the price line with a Simple Moving Average (SMA) overlay.
// Window defaults to 10 buckets (= 10 minutes given downsamplePrice).
function MovingAverageChart({
  priceData = [],
  window = 10,
  darkMode,
}) {
  const safe = Array.isArray(priceData) ? priceData : [];

  const fmt = (t) => {
    if (!t) return "";
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return String(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const option = useMemo(() => {
    const x = safe.map((d) => fmt(d.time));
    const price = safe.map((d) => Number(d.price) || 0);

    // Rolling SMA. For i < window-1 emit null so the line begins after
    // there's enough history.
    const sma = new Array(price.length).fill(null);
    let sum = 0;
    for (let i = 0; i < price.length; i++) {
      sum += price[i];
      if (i >= window) sum -= price[i - window];
      if (i >= window - 1) sma[i] = +(sum / window).toFixed(2);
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
      xAxis: { type: "category", data: x, axisLabel, axisLine },
      yAxis: {
        type: "value",
        scale: true,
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
          data: price,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: darkMode ? "#3b82f6" : "#2563eb",
            width: 2,
          },
          z: 2,
        },
        {
          name: `SMA(${window})`,
          type: "line",
          data: sma,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: "#f59e0b",
            width: 2.5,
            type: "solid",
          },
          z: 3,
        },
      ],
    };
  }, [safe, window, darkMode]);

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
          Price + Moving Avg
        </h2>
        <p
          className={`text-xs mt-0.5 ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Simple moving average over {window} buckets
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

export default memo(MovingAverageChart);
