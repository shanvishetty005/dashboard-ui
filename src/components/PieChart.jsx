import Plot from "react-plotly.js";

function PieChart({ data }) {
  
  const safeData = Array.isArray(data) ? data : [];

 
  const sorted = [...safeData].sort((a, b) => b.count - a.count);

  //  top 5  
  const topData = sorted.slice(0, 5);

  const labels = topData.map((d) => d.symbol);
  const values = topData.map((d) => d.count);

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-300 mb-4">
        Trade Distribution (Top 5)
      </h2>

      <Plot
        data={[
          {
            type: "pie",
            labels,
            values,

            hole: 0.6, //  donut style

            textinfo: "percent", 
            textfont: { size: 14 },

            hovertemplate:
              "<b>%{label}</b><br>Trades: %{value}<br>%{percent}<extra></extra>",

            marker: {
              colors: [
                "#3b82f6",
                "#22c55e",
                "#f59e0b",
                "#ef4444",
                "#a855f7"
              ],
              line: {
                color: "#0f172a",
                width: 2
              }
            }
          }
        ]}
        layout={{
          autosize: true,
          margin: { l: 20, r: 20, t: 10, b: 10 },

          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",

          font: { color: "#cbd5f5" },

          showlegend: true,

          legend: {
            orientation: "v",
            x: 1,
            y: 0.5,
            font: { color: "#94a3b8" }
          },

          
          annotations: [
            {
              text: "Trades",
              showarrow: false,
              font: { size: 16, color: "#94a3b8" }
            }
          ]
        }}
        config={{ displayModeBar: false }}
        style={{ width: "100%", height: "350px" }}
      />

      {/* ✅ empty state */}
      {safeData.length === 0 && (
        <p className="text-gray-500 text-sm mt-2">
          No trade distribution data
        </p>
      )}
    </div>
  );
}

export default PieChart;