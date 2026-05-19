import { memo, useMemo } from "react";
import Plot from "react-plotly.js";

function PriceChart({
  data,
  type = "line",
  darkMode,
}) {

  const safeData = Array.isArray(data)
    ? data
    : [];

  // Aggregate by minute. Memoized: with realtime data this would otherwise
  // re-run on every parent re-render (every 5s) even when `data` did not
  // change identity.
  const { x, y } = useMemo(() => {
    const map = {};
    for (let i = 0; i < safeData.length; i++) {
      const d = safeData[i];
      if (!d) continue;
      const time = new Date(d.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      if (!map[time]) map[time] = { sum: 0, count: 0 };
      map[time].sum += Number(d.price) || 0;
      map[time].count += 1;
    }
    const keys = Object.keys(map);
    const xs = new Array(keys.length);
    const ys = new Array(keys.length);
    for (let i = 0; i < keys.length; i++) {
      xs[i] = keys[i];
      ys[i] = map[keys[i]].sum / map[keys[i]].count;
    }
    return { x: xs, y: ys };
  }, [safeData]);

  // DYNAMIC CHART CONFIG
  const getChartConfig = () => {

    switch (type) {

      case "scatter":

        return {
          x,
          y,

          type: "scatter",

          mode: "markers",

          marker: {
            color: darkMode
              ? "#3b82f6"
              : "#2563eb",

            size: 7,
          },
        };

      case "area":

        return {
          x,
          y,

          type: "scatter",

          mode: "lines",

          fill: "tozeroy",

          fillcolor: darkMode
            ? "rgba(59,130,246,0.15)"
            : "rgba(37,99,235,0.12)",

          line: {
            color: darkMode
              ? "#3b82f6"
              : "#2563eb",

            width: 3,

            shape: "linear",
          },
        };

      case "line":
      default:

        return {
          x,
          y,

          type: "scatter",

          mode: "lines",

          line: {
            color: darkMode
              ? "#3b82f6"
              : "#2563eb",

            width: 3,

            shape: "linear",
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

      {/* TITLE */}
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
          Price Trend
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
          Real-time stock price visualization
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
              "Price: ₹%{y:.2f}<extra></extra>",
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

            title: "Price",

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

export default memo(PriceChart);