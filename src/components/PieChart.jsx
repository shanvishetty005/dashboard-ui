import Plot from "react-plotly.js";

function PieChart({
  data,
  darkMode,
}) {

  const safeData = Array.isArray(data)
    ? data
    : [];

  // SORT DESC
  const sorted = [...safeData]
    .sort((a, b) => b.count - a.count);

  // TOP 5
  const topData = sorted.slice(0, 5);

  const labels = topData.map(
    (d) => d.symbol
  );

  const values = topData.map(
    (d) => d.count
  );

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
          Trade Distribution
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
          Top 5 traded symbols overview
        </p>

      </div>

      {/* CHART */}
      <Plot

        useResizeHandler={true}

        data={[
          {
            type: "pie",

            labels,

            values,

            hole: 0.6,

            textinfo: "percent",

            textfont: {
              size: 14,

              color: darkMode
                ? "#ffffff"
                : "#0f172a",
            },

            hovertemplate:
              "<b>%{label}</b><br>" +
              "Trades: %{value}<br>" +
              "%{percent}<extra></extra>",

            marker: {

              colors: [
                "#3b82f6",
                "#22c55e",
                "#f59e0b",
                "#ef4444",
                "#a855f7",
              ],

              line: {
                color: darkMode
                  ? "#0f172a"
                  : "#ffffff",

                width: 2,
              },
            },
          },
        ]}

        layout={{

          autosize: true,

          margin: {
            l: 20,
            r: 20,
            t: 10,
            b: 10,
          },

          paper_bgcolor: "transparent",

          plot_bgcolor: "transparent",

          font: {
            color: darkMode
              ? "#cbd5e1"
              : "#334155",
          },

          showlegend: true,

          legend: {

            orientation: "v",

            x: 1,

            y: 0.5,

            font: {
              color: darkMode
                ? "#94a3b8"
                : "#475569",
            },
          },

          annotations: [
            {
              text: "Trades",

              showarrow: false,

              font: {
                size: 16,

                color: darkMode
                  ? "#94a3b8"
                  : "#475569",
              },
            },
          ],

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
          height: "360px",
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
          No trade distribution data
        </p>
      )}
    </div>
  );
}

export default PieChart;