import Plot from "react-plotly.js";

function PriceChart({ data, type = "line" }) {
  const safeData = Array.isArray(data) ? data : [];

  // 🔹 Aggregate data by minute (avg price)
  const processData = (data) => {
    const map = {};

    data.forEach((d) => {
      const time = new Date(d.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (!map[time]) map[time] = [];

      map[time].push(d.price);
    });

    return Object.keys(map).map((time) => ({
      time,
      price:
        map[time].reduce((a, b) => a + b, 0) / map[time].length,
    }));
  };

  const processed = processData(safeData);

  const x = processed.map((d) => d.time);
  const y = processed.map((d) => d.price);

  // 🔥 Dynamic config based on type
  const getChartConfig = () => {
    switch (type) {
      case "scatter":
        return {
          x,
          y,
          type: "scatter",
          mode: "markers",
          marker: {
            color: "#3b82f6",
            size: 6,
          },
        };

      case "area":
        return {
          x,
          y,
          type: "scatter",
          mode: "lines",
          fill: "tozeroy",
          line: {
            color: "#3b82f6",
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
            color: "#3b82f6",
            width: 3,
            shape: "linear",
          },
        };
    }
  };

  return (
    <div className="bg-gray-900 p-4 rounded-xl shadow-md w-full">
      {/* Title */}
      <h2 className="text-lg font-semibold text-gray-300 mb-4">
        Price Trend
      </h2>

      <Plot
        data={[
          {
            ...getChartConfig(),
            hovertemplate:
              "<b>%{x}</b><br>Price: ₹%{y:.2f}<extra></extra>",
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
            title: "Price",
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

export default PriceChart;