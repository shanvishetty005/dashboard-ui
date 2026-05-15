import Plot from "react-plotly.js";

function CombinedChart({
  priceData,
  volumeData,
  darkMode,
}) {

  // ✅ LIMIT DATA TO REDUCE CLUTTER
  const safePrice = Array.isArray(priceData)
    ? priceData.slice(-10)
    : [];

  const safeVolume = Array.isArray(volumeData)
    ? volumeData.slice(-10)
    : [];

  // ✅ FORMAT TIME
  const formatTime = (t) => {
    if (!t) return "";

    return new Date(t).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ✅ PRICE DATA
  const px = safePrice
    .filter(
      (d) =>
        d?.time &&
        d?.price !== undefined
    )
    .map((d) =>
      formatTime(d.time)
    );

  const py = safePrice
    .filter(
      (d) =>
        d?.time &&
        d?.price !== undefined
    )
    .map((d) => d.price);

  // ✅ VOLUME DATA
  const vx = safeVolume
    .filter(
      (d) =>
        d?.time &&
        d?.volume !== undefined
    )
    .map((d) =>
      formatTime(d.time)
    );

  const vy = safeVolume
    .filter(
      (d) =>
        d?.time &&
        d?.volume !== undefined
    )
    .map((d) => d.volume);

  return (
    <div
  className={`
    p-6
    rounded-2xl
    shadow-lg
    border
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
      <div className="mb-6">

        <h2
  className={`
    text-2xl
    font-semibold

    ${
      darkMode
        ? "text-white"
        : "text-slate-900"
    }
  `}
>
          Market Overview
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
          Price & volume visualization
        </p>

      </div>

      {/* CHART */}
      <Plot

        // ✅ IMPORTANT FIX
        useResizeHandler={true}

        data={[

          // ✅ PRICE LINE
          {
            x: px,
            y: py,

            type: "scatter",

            mode: "lines",

            name: "Price",

            line: {
  color: darkMode
    ? "#3b82f6"
    : "#2563eb",

  width: 3,

  shape: "linear",
},

            

            yaxis: "y1",
          },

          // ✅ VOLUME BAR
          {
            x: vx,
            y: vy,

            type: "bar",

            name: "Volume",

            marker: {
  color: darkMode
    ? "rgba(245,158,11,0.25)"
    : "rgba(245,158,11,0.45)",
},

            

            yaxis: "y2",
          },
        ]}

       layout={{

  autosize: true,

  margin: {
    l: 40,
    r: 40,
    t: 20,
    b: 40,
  },

  paper_bgcolor: "transparent",

  plot_bgcolor: "transparent",

  font: {
    color: darkMode
      ? "#cbd5e1"
      : "#334155",
  },

  showlegend: false,

  hovermode: "closest",

  xaxis: {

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

    nticks: 5,
  },

  yaxis: {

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

  yaxis2: {

    overlaying: "y",

    side: "right",

    showgrid: false,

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
      />

      {/* EMPTY STATE */}
      {safePrice.length === 0 && (
        <p
  className={`
    text-sm
    mt-4

    ${
      darkMode
        ? "text-slate-500"
        : "text-slate-400"
    }
  `}
>
          No market data available
        </p>
      )}
    </div>
  );
}

export default CombinedChart;