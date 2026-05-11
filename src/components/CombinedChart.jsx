import Plot from "react-plotly.js";

function CombinedChart({
  priceData,
  volumeData,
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
      className="
      bg-gray-900
      p-6
      rounded-2xl
      shadow-lg
      border
      border-slate-800
      "
    >

      {/* HEADER */}
      <div className="mb-6">

        <h2 className="text-2xl font-semibold text-white">
          Market Overview
        </h2>

        <p className="text-sm text-gray-400 mt-1">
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
              color: "#3b82f6",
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
              color: "#f59e0b",
              opacity: 0.20,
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
            color: "#cbd5f5",
          },

          showlegend: false,

          hovermode:  "closest",

          // ✅ X AXIS
          xaxis: {
            showgrid: false,

            zeroline: false,

            color: "#94a3b8",

            nticks: 5,
          },

          // ✅ PRICE AXIS
          yaxis: {
            showgrid: true,

            gridcolor:
              "rgba(255,255,255,0.03)",

            zeroline: false,

            color: "#94a3b8",
          },

          // ✅ VOLUME AXIS
          yaxis2: {
            overlaying: "y",

            side: "right",

            showgrid: false,

            color: "#94a3b8",
          },
        }}

        config={{

          displayModeBar: false,

          responsive: true,

          scrollZoom: false,

          
        }}

        style={{
          width: "100%",
          height: "450px",
        }}
      />

      {/* EMPTY STATE */}
      {safePrice.length === 0 && (
        <p className="text-gray-500 text-sm mt-4">
          No market data available
        </p>
      )}
    </div>
  );
}

export default CombinedChart;