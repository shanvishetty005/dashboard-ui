import { memo, useMemo } from "react";
import Plot from "react-plotly.js";

function VolumeChart({
  data,
  type = "bar",
  darkMode,
}) {

  const safeData = Array.isArray(data)
    ? data
    : [];

  // Aggregate by minute (memoized).
  const { x, y } = useMemo(() => {
    const map = {};
    for (let i = 0; i < safeData.length; i++) {
      const d = safeData[i];
      if (!d) continue;
      const time = new Date(d.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      map[time] = (map[time] || 0) + (Number(d.volume) || 0);
    }
    const keys = Object.keys(map);
    const xs = new Array(keys.length);
    const ys = new Array(keys.length);
    for (let i = 0; i < keys.length; i++) {
      xs[i] = keys[i];
      ys[i] = map[keys[i]];
    }
    return { x: xs, y: ys };
  }, [safeData]);

  // DYNAMIC CONFIG
  const getChartConfig = () => {

    switch (type) {

      case "area":

        return {
          x,
          y,

          type: "scatter",

          mode: "lines",

          fill: "tozeroy",

          fillcolor: darkMode
            ? "rgba(245,158,11,0.15)"
            : "rgba(245,158,11,0.12)",

          line: {
            color: darkMode
              ? "#f59e0b"
              : "#d97706",

            width: 3,
          },
        };

      case "scatter":

        return {
          x,
          y,

          type: "scatter",

          mode: "markers",

          marker: {
            color: darkMode
              ? "#f59e0b"
              : "#d97706",

            size: 7,
          },
        };

      case "bar":
      default:

        return {
          x,
          y,

          type: "bar",

          marker: {
            color: darkMode
              ? "rgba(245,158,11,0.85)"
              : "rgba(217,119,6,0.75)",
          },
        };
    }
  };

  return (

    <div
      className={`
        w-full
        p-5
        rounded-2xl
        border
        shadow-lg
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
          {type === "area"
            ? "Volume Area"
            : type === "scatter"
            ? "Volume Scatter"
            : "Volume Trend"}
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
          Real-time market volume analytics
        </p>

      </div>

      {/* CHART */}
      <Plot

        useResizeHandler={true}

        data={[
          {
            ...getChartConfig(),

            hovertemplate:
              "<b>%{x}</b><br>" +
              "Volume: %{y}<extra></extra>",
          },
        ]}

        layout={{

          autosize: true,

          margin: {
            l: 40,
            r: 20,
            t: 10,
            b: 40,
          },

          paper_bgcolor: "transparent",

          plot_bgcolor: "transparent",

          font: {
            color: darkMode
              ? "#cbd5e1"
              : "#334155",
          },

          hovermode: "closest",

          xaxis: {

            title: "Time",

            showgrid: false,

            zeroline: false,

            color: darkMode
              ? "#94a3b8"
              : "#475569",

            tickfont: {
              color: darkMode
                ? "#94a3b8"
                : "#475569",
            },

            linecolor: darkMode
              ? "rgba(255,255,255,0.08)"
              : "rgba(0,0,0,0.15)",
          },

          yaxis: {

            title: "Volume",

            showgrid: true,

            gridcolor: darkMode
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.08)",

            zeroline: false,

            color: darkMode
              ? "#94a3b8"
              : "#475569",

            tickfont: {
              color: darkMode
                ? "#94a3b8"
                : "#475569",
            },
          },

          hoverlabel: {

            bgcolor: darkMode
              ? "#0f172a"
              : "#ffffff",

            bordercolor: darkMode
              ? "#334155"
              : "#cbd5e1",

            font: {
              color: darkMode
                ? "#ffffff"
                : "#0f172a",
            },
          },
        }}

        config={{
          displayModeBar: false,
          responsive: true,
        }}

        style={{
          width: "100%",
          height: "320px",
        }}
      />

      {/* EMPTY STATE */}
      {safeData.length === 0 && (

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
          No data available for selected month
        </p>
      )}
    </div>
  );
}

export default memo(VolumeChart);