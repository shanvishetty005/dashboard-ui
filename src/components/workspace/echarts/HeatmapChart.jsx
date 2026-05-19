import React from "react";

import ReactECharts from "echarts-for-react";

function HeatmapChart({
  priceData = [],
  volumeData = [],
  alerts = [],
  darkMode,
}) {

  // =========================================
  // SAFE DATA
  // =========================================

  const safePrice = Array.isArray(priceData)
    ? priceData
    : [];

  const safeVolume = Array.isArray(volumeData)
    ? volumeData
    : [];

  // =========================================
  // BUILD ADVANCED HEATMAP
  // =========================================

  const hourMap = {};

  safePrice.forEach((item, index) => {

    if (!item?.time) return;

    const hour = new Date(item.time).getHours();

    const volume =
      Number(safeVolume[index]?.volume || 0);

    const price =
      Number(item?.price || 0);

    const prevPrice =
      Number(
        safePrice[index - 1]?.price || price
      );

    const volatility =
      Math.abs(price - prevPrice);

    const alertCount =
      alerts?.filter((a) => {

        if (!a?.timestamp) return false;

        return (
          new Date(a.timestamp).getHours() ===
          hour
        );

      }).length || 0;

    if (!hourMap[hour]) {

      hourMap[hour] = {
        volume: 0,
        volatility: 0,
        alerts: 0,
      };
    }

    hourMap[hour].volume += volume;
    hourMap[hour].volatility += volatility;
    hourMap[hour].alerts += alertCount;
  });

  const sortedHours = Object.keys(hourMap)
    .map(Number)
    .sort((a, b) => a - b);

  const xLabels = sortedHours.map(
    (h) => `${h}:00`
  );

  const yLabels = [
    "Volume",
    "Volatility",
    "Alerts",
  ];

  // Build one normalized intensity (0..1) per cell so volume (billions),
  // volatility (decimals) and alerts (small ints) map onto a comparable
  // colour scale. The tooltip / cell label still shows the real raw value.
  const rowMax = { volume: 1, volatility: 1, alerts: 1 };
  sortedHours.forEach((hour) => {
    const m = hourMap[hour];
    if (m.volume > rowMax.volume) rowMax.volume = m.volume;
    if (m.volatility > rowMax.volatility) rowMax.volatility = m.volatility;
    if (m.alerts > rowMax.alerts) rowMax.alerts = m.alerts;
  });

  // Compact formatter for the cell label so "7968536950860" doesn't render
  // overflowing the cell.
  const fmtCompact = (n) => {
    const v = Number(n) || 0;
    const a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(1) + "B";
    if (a >= 1e6) return (v / 1e6).toFixed(1) + "M";
    if (a >= 1e3) return (v / 1e3).toFixed(1) + "K";
    if (a < 10) return v.toFixed(2);
    return String(Math.round(v));
  };

  // ECharts heatmap data items: [x, y, intensity, { rawValue, rawLabel }]
  const heatData = [];
  sortedHours.forEach((hour, xIndex) => {
    const m = hourMap[hour];

    heatData.push({
      value: [xIndex, 0, Number((m.volume / rowMax.volume).toFixed(3))],
      raw: m.volume,
      label: fmtCompact(m.volume),
    });

    heatData.push({
      value: [xIndex, 1, Number((m.volatility / rowMax.volatility).toFixed(3))],
      raw: m.volatility,
      label: m.volatility.toFixed(2),
    });

    heatData.push({
      value: [xIndex, 2, Number((m.alerts / rowMax.alerts).toFixed(3))],
      raw: m.alerts,
      label: String(m.alerts),
    });
  });

  const maxValue = 1;

  // =========================================
  // PEAK HOUR
  // =========================================

  let busiestHour = "--";

  if (sortedHours.length > 0) {

    let highestValue = 0;

    sortedHours.forEach((hour) => {

      const total =
        hourMap[hour].volume +
        hourMap[hour].volatility +
        hourMap[hour].alerts;

      if (total > highestValue) {

        highestValue = total;
        busiestHour = hour;
      }
    });
  }

  // =========================================
  // OPTION
  // =========================================

  const option = {

    backgroundColor: "transparent",

    tooltip: {

      trigger: "item",

      position: "top",

      formatter: (params) => {

        if (
          !params ||
          !params.value ||
          !Array.isArray(params.value)
        ) {
          return "No Data";
        }

        const xIndex = params.value[0];
        const yIndex = params.value[1];
        const intensity = params.value[2];
        const raw = params.data?.raw;
        const rawLabel = params.data?.label;

        return `
          <div style="padding:8px">
            <strong>${yLabels[yIndex] || "Metric"}</strong>
            <br/>Time: ${xLabels[xIndex] || "--"}
            <br/>Value: ${rawLabel ?? raw ?? 0}
            <br/>Intensity: ${(intensity * 100).toFixed(0)}%
          </div>
        `;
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
      top: "10%",
      left: "12%",
      right: "5%",
      bottom: "20%",
    },

    xAxis: {

      type: "category",

      data: xLabels,

      splitArea: {
        show: true,
      },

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

      type: "category",

      data: yLabels,

      splitArea: {
        show: true,
      },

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

    visualMap: {

      min: 0,

      max: maxValue,

      calculable: true,

      orient: "horizontal",

      left: "center",

      bottom: "2%",

      text: [
        "High",
        "Low",
      ],

      textStyle: {
        color: darkMode
          ? "#94a3b8"
          : "#475569",
      },

      inRange: {

        color: [
          "#0f172a",
          "#1d4ed8",
          "#06b6d4",
          "#22c55e",
          "#facc15",
          "#ef4444",
        ],
      },
    },

    series: [
      {
        name: "Market Activity",

        type: "heatmap",

        silent: true,

        data: heatData || [],

        label: {

          show: true,

          // Show the compact raw value (e.g. "7.9B", "0.51", "3") so cells
          // are readable instead of showing the normalized intensity.
          formatter: (p) => p.data?.label ?? p.value?.[2] ?? "",

          color: darkMode
            ? "#ffffff"
            : "#0f172a",

          fontSize: 11,
        },

        animation: false,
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
          Market Heatmap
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
          Volume • Volatility • Alerts
        </p>

      </div>

      {/* INSIGHTS */}
      <div
        className="
          mb-4
          grid
          grid-cols-2
          gap-4
        "
      >

        <div
          className={`
            rounded-xl
            p-3

            ${
              darkMode
                ? "bg-slate-900/60"
                : "bg-slate-100"
            }
          `}
        >
          <p className="text-xs text-slate-400">
            Peak Activity Hour
          </p>

          <h3
            className={`
              text-lg
              font-bold

              ${
                darkMode
                  ? "text-cyan-400"
                  : "text-cyan-600"
              }
            `}
          >
            {busiestHour}:00
          </h3>
        </div>

        <div
          className={`
            rounded-xl
            p-3

            ${
              darkMode
                ? "bg-slate-900/60"
                : "bg-slate-100"
            }
          `}
        >
          <p className="text-xs text-slate-400">
            Metrics
          </p>

          <h3
            className={`
              text-lg
              font-bold

              ${
                darkMode
                  ? "text-emerald-400"
                  : "text-emerald-600"
              }
            `}
          >
            Volume • Volatility • Alerts
          </h3>
        </div>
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
      {safePrice.length === 0 && (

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
          No heatmap data available
        </p>
      )}
    </div>
  );
}

export default HeatmapChart;