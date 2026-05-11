import Plot from "react-plotly.js";

function VolumeChart({ data, type = "bar" }) {
  const safeData = Array.isArray(data) ? data : [];

  // 🔹 Aggregate volume per minute
  const processVolume = (data) => {
    const map = {};

    data.forEach((d) => {
      const time = new Date(d.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (!map[time]) map[time] = 0;

      map[time] += d.volume;
    });

    return Object.keys(map).map((time) => ({
      time,
      volume: map[time],
    }));
  };

  const processed = processVolume(safeData);

  const x = processed.map((d) => d.time);
  const y = processed.map((d) => d.volume);

  // 🔥 Dynamic chart config
  const getChartConfig = () => {
    switch (type) {
      case "area":
        return {
          x,
          y,
          type: "scatter",
          mode: "lines",
          fill: "tozeroy",
          line: {
            color: "#f59e0b",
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
            color: "#f59e0b",
            size: 6,
          },
        };

      case "bar":
      default:
        return {
          x,
          y,
          type: "bar",
          marker: {
            color: "#f59e0b",
            opacity: 0.85,
          },
        };
    }
  };

  return (
    <div className="bg-gray-900 p-4 rounded-xl shadow-md w-full">
      {/* Dynamic Title */}
      <h2 className="text-lg font-semibold text-gray-300 mb-4">
        {type === "area"
          ? "Volume Area"
          : type === "scatter"
          ? "Volume Scatter"
          : "Volume Trend"}
      </h2>

      <Plot
        data={[
          {
            ...getChartConfig(),
            hovertemplate:
              "<b>%{x}</b><br>Volume: %{y}<extra></extra>",
          },
        ]}
        layout={{
          autosize: true,
          margin: { l: 40, r: 20, t: 10, b: 40 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: {
            color: "#cbd5f5",
          },
          xaxis: {
            title: "Time",
            showgrid: false,
            zeroline: false,
            color: "#94a3b8",
          },
          yaxis: {
            title: "Volume",
            gridcolor: "#1e293b",
            zeroline: false,
            color: "#94a3b8",
          },
        }}
        config={{
          displayModeBar: false,
          responsive: true,
        }}
        style={{ width: "100%", height: "300px" }}
      />

      {/* Empty state */}
      {safeData.length === 0 && (
        <p className="text-gray-500 text-sm mt-2">
          No data available for selected month
        </p>
      )}
    </div>
  );
}

export default VolumeChart;