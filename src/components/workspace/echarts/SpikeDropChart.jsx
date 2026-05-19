import React, { memo, useMemo } from "react";
import ReactECharts from "echarts-for-react";

// Normalizes the raw alert type to match Alert.jsx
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

// Counts alerts by normalized type and renders a bar comparison.
function SpikeDropChart({ alerts = [], darkMode }) {
  const safeAlerts = Array.isArray(alerts) ? alerts : [];

  const { spikeCount, dropCount, volumeSpikeCount, pumpDumpCount, total } = useMemo(() => {
    let s = 0, d = 0, vs = 0, pd = 0;
    for (let i = 0; i < safeAlerts.length; i++) {
      const a = safeAlerts[i];
      if (!a) continue;
      const t = normalizeAlertType(a);
      if (t === "SPIKE") s += 1;
      else if (t === "DROP") d += 1;
      else if (t === "VOLUME_SPIKE") vs += 1;
      else if (t === "PUMP_DUMP") pd += 1;
    }
    return {
      spikeCount: s,
      dropCount: d,
      volumeSpikeCount: vs,
      pumpDumpCount: pd,
      total: s + d + vs + pd,
    };
  }, [safeAlerts]);

  const option = useMemo(() => {
    const axisLabel = {
      color: darkMode ? "#cbd5e1" : "#334155",
      fontSize: 11,
      fontWeight: 600,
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
      },
      grid: { top: 30, left: 50, right: 24, bottom: 36, containLabel: true },
      xAxis: {
        type: "category",
        data: ["SPIKE", "DROP", "VOL SPIKE", "PUMP/DUMP"],
        axisLabel,
        axisLine: {
          lineStyle: { color: darkMode ? "#334155" : "#cbd5e1" },
        },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLabel: {
          color: darkMode ? "#94a3b8" : "#475569",
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
          },
        },
      },
      series: [
        {
          name: "Alerts",
          type: "bar",
          data: [
            {
              value: spikeCount,
              itemStyle: { color: "#22c55e", borderRadius: [6, 6, 0, 0] },
            },
            {
              value: dropCount,
              itemStyle: { color: "#ef4444", borderRadius: [6, 6, 0, 0] },
            },
            {
              value: volumeSpikeCount,
              itemStyle: { color: "#a855f7", borderRadius: [6, 6, 0, 0] },
            },
            {
              value: pumpDumpCount,
              itemStyle: { color: "#f59e0b", borderRadius: [6, 6, 0, 0] },
            },
          ],
          barWidth: 48,
          label: {
            show: true,
            position: "top",
            color: darkMode ? "#e2e8f0" : "#0f172a",
            fontWeight: 700,
          },
        },
      ],
    };
  }, [spikeCount, dropCount, volumeSpikeCount, pumpDumpCount, darkMode]);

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
            Alert Distribution
          </h2>
          <p
            className={`text-xs mt-0.5 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {total} alerts &mdash; Spike {spikeCount} &bull; Drop {dropCount} &bull; Vol Spike {volumeSpikeCount} &bull; Pump/Dump {pumpDumpCount}
          </p>
        </div>
      </div>

      <ReactECharts
        option={option}
        notMerge={true}
        lazyUpdate={true}
        style={{ height: "360px", width: "100%" }}
      />
    </div>
  );
}

export default memo(SpikeDropChart);
