import LineChart from "./echarts/LineChart";
import AreaChart from "./echarts/AreaChart";
import BarChart from "./echarts/BarChart";
import ScatterChart from "./echarts/ScatterChart";
import PieChart from "./echarts/PieChart";
import CombinedChart from "./echarts/CombinedChart";
import CandlestickChart from "./echarts/CandlestickChart";
import HeatmapChart from "./echarts/HeatmapChart";

function ChartWidget({

  widget,

  priceData,
  volumeData,

  tradeDistribution,

  alerts,

  darkMode,
}) {

  // =========================================
  // DYNAMIC CHART RENDERER
  // =========================================

  switch (widget.type) {

    // =======================================
    // PRICE CHARTS
    // =======================================

    case "price-line":

      return (

        <LineChart
          data={priceData}
          darkMode={darkMode}
        />
      );

    case "price-area":

      return (

        <AreaChart
          data={priceData}
          darkMode={darkMode}
        />
      );

    case "price-scatter":

      return (

        <ScatterChart
          data={priceData}
          darkMode={darkMode}
        />
      );

    // =======================================
    // VOLUME CHARTS
    // =======================================

    case "volume-bar":

      return (

        <BarChart
          data={volumeData}
          darkMode={darkMode}
        />
      );

    case "volume-area":

      return (

        <AreaChart
          data={volumeData}
          darkMode={darkMode}
          volumeMode={true}
        />
      );

    // =======================================
    // TRADE DISTRIBUTION
    // =======================================

    case "pie":

      return (

        <PieChart
          data={tradeDistribution}
          darkMode={darkMode}
        />
      );

    // =======================================
    // FUSION ANALYTICS
    // =======================================

    case "combined-chart":

      return (

        <CombinedChart
          priceData={priceData}
          volumeData={volumeData}
          darkMode={darkMode}
        />
      );

    // =======================================
    // ADVANCED ANALYTICS
    // =======================================

    case "candlestick":

      return (

        <CandlestickChart
          priceData={priceData}
          darkMode={darkMode}
        />
      );

    case "heatmap":

      return (

        <HeatmapChart
          priceData={priceData}
          volumeData={volumeData}
          alerts={alerts}
          darkMode={darkMode}
        />
      );

    // =======================================
    // DEFAULT
    // =======================================

    default:

      return (

        <div
          className={`
            h-[300px]
            rounded-2xl
            flex
            items-center
            justify-center

            ${
              darkMode
                ? `
                  bg-[#071028]
                  border
                  border-cyan-500/10
                `
                : `
                  bg-slate-100
                  border
                  border-slate-200
                `
            }
          `}
        >

          <p
            className={
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }
          >
            Unsupported widget type
          </p>

        </div>
      );
  }
}

export default ChartWidget;