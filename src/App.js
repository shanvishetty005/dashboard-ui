import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import {
  getPriceTrend,
  getVolumeTrend,
  getTradeDistribution,
  getStockSummary,
  getSymbols,
  getLatestAlerts,
  getTotalVolume
} from "./utils/api.js";

import KPIcards from "./components/KPIcards";
import PriceChart from "./components/PriceChart";
import VolumeChart from "./components/VolumeChart";
import PieChart from "./components/PieChart";
import Alert from "./pages/Alert";
import Status from "./pages/Status";

import Plot from "react-plotly.js";

function App() {

  const [priceData, setPriceData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const [alerts, setAlerts] = useState([]);

  const [symbol, setSymbol] = useState("");
  const [symbols, setSymbols] = useState([]);

  const [selectedDate, setSelectedDate] = useState(new Date());

  const [stockSummary, setStockSummary] = useState({
    symbol: "",
    ltp: 0,
    open: 0,
    close: 0,
    high: 0,
    low: 0,
    changePercent: 0,
    volume: 0,
    totalTrades: 0,
  });

  const [activePage, setActivePage] = useState("visualization");

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [charts, setCharts] = useState([]);

  // Responsive Sidebar
  useEffect(() => {

    const handleResize = () => {

      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);

      } else {
        setIsSidebarOpen(true);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () =>
      window.removeEventListener("resize", handleResize);

  }, []);

  // Format Month
  const formatMonth = (date) => {

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const year = date.getFullYear();

    return `${year}-${month}`;
  };

  // Load Symbols
  useEffect(() => {

    getSymbols().then((data) => {

      setSymbols(data || []);

      if (data?.length > 0) {
        setSymbol(data[0]);
      }
    });

  }, []);

  // Fetch Dashboard Data
  useEffect(() => {

    if (!symbol) return;

    const fetchData = () => {

      const formattedMonth =
        formatMonth(selectedDate);

      // PRICE TREND
      getPriceTrend(
        symbol,
        formattedMonth
      ).then(setPriceData);

      // VOLUME TREND
      getVolumeTrend(
        symbol,
        formattedMonth
      ).then(setVolumeData);

      // PIE DATA
      getTradeDistribution(symbol)
        .then(setPieData);

      // STOCK SUMMARY
Promise.all([
  getStockSummary(symbol),
  getTotalVolume(symbol),
])

.then(([summaryData, totalVolume]) => {

  setStockSummary({

    ...summaryData,

    volume: totalVolume || 0,
  });
});

      // ALERTS
      getLatestAlerts(symbol)
        .then((data) => {

          const alertData =
            data?.data || data || [];

          const filteredAlerts =
            alertData.filter(
              (a) => a.symbol === symbol
            );

          setAlerts(filteredAlerts);

        });
    };

    fetchData();

    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);

  }, [symbol, selectedDate]);

  // Add Widget
  const addChart = (type) => {

    const newChart = {
      id: Date.now(),
      type,
    };

    setCharts((prev) => [...prev, newChart]);
  };

  // Remove Widget
  const removeChart = (id) => {

    setCharts((prev) =>
      prev.filter((c) => c.id !== id)
    );
  };

  // Dynamic Chart Renderer
  const renderChart = (chart) => {

    switch (chart.type) {

      case "price-line":
        return (
          <PriceChart
            data={priceData}
            type="line"
          />
        );

      case "price-area":
        return (
          <PriceChart
            data={priceData}
            type="area"
          />
        );

      case "price-scatter":
        return (
          <PriceChart
            data={priceData}
            type="scatter"
          />
        );

      case "volume-bar":
        return (
          <VolumeChart
            data={volumeData}
            type="bar"
          />
        );

      case "volume-area":
        return (
          <VolumeChart
            data={volumeData}
            type="area"
          />
        );

      case "volume-scatter":
        return (
          <VolumeChart
            data={volumeData}
            type="scatter"
          />
        );

      case "pie":
        return (
          <PieChart data={pieData} />
        );

      default:
        return null;
    }
  };

  // Combined Chart
const CombinedChart = ({ alerts }) => {

  // ✅ GROUP DATA BY TIME
  const groupedData = {};

  priceData.forEach((p, index) => {

    const time = new Date(p.time)
      .toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

    if (!groupedData[time]) {

      groupedData[time] = {
        prices: [],
        volume: 0,
      };
    }

    groupedData[time].prices.push(
      p.price
    );

    if (volumeData[index]) {

      groupedData[time].volume +=
        volumeData[index].volume || 0;
    }
  });

  // ✅ FINAL CLEAN DATA
  const processed = Object.keys(groupedData)
    .slice(-12)
    .map((time) => ({

      time,

      price:
        groupedData[time].prices.reduce(
          (a, b) => a + b,
          0
        ) /
        groupedData[time].prices.length,

      volume:
        groupedData[time].volume,
    }));

  // AXIS
  const px = processed.map(
    (d) => d.time
  );

  const py = processed.map((d) =>
    Number(d.price.toFixed(2))
  );

  const vy = processed.map(
    (d) => d.volume
  );

  // ALERTS
  const spikeAlerts = alerts.filter(
    (a) => a.errorType === "SPIKE"
  );

  const dropAlerts = alerts.filter(
    (a) => a.errorType === "DROP"
  );

  const formatTime = (t) =>
    new Date(t).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (

    <div className="bg-gray-900 p-6 rounded-2xl shadow-lg border border-slate-800">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">

        <div>

          <h2 className="text-2xl font-semibold text-white">
            Market Overview
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Price & volume analytics
          </p>

        </div>

        {/* LEGEND */}
        <div className="flex gap-5 text-sm flex-wrap">

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-gray-300">
              Price
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-gray-300">
              Volume
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-gray-300">
              Spike
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-gray-300">
              Drop
            </span>
          </div>

        </div>
      </div>

      {/* CHART */}
      <Plot

        useResizeHandler={true}

        data={[

          // ✅ VOLUME BAR
          {
            x: px,
            y: vy,

            type: "bar",

            name: "Volume",

            marker: {
              color: "rgba(245,158,11,0.35)",
            },

            yaxis: "y2",

            hovertemplate:
              "<b>%{x}</b><br>" +
              "Volume: %{y}<extra></extra>",
          },

          // ✅ PRICE LINE
          {
            x: px,
            y: py,

            type: "scatter",

            mode: "lines",

            name: "Price",

            line: {
              color: "#3b82f6",
              width: 4,
              shape: "spline",
              smoothing: 1.2,
            },

            hovertemplate:
              "<b>%{x}</b><br>" +
              "Price: ₹%{y}<extra></extra>",

            yaxis: "y1",
          },

          // ✅ SPIKE ALERTS
          {
            x: spikeAlerts.map((a) =>
              formatTime(a.timestamp)
            ),

            y: spikeAlerts.map(
              (a) => a.price
            ),

            type: "scatter",

            mode: "markers",

            name: "Spike",

            marker: {
              color: "#22c55e",
              size: 10,
              symbol: "triangle-up",
            },

            hovertemplate:
              "<b>SPIKE</b><br>" +
              "₹%{y}<extra></extra>",
          },

          // ✅ DROP ALERTS
          {
            x: dropAlerts.map((a) =>
              formatTime(a.timestamp)
            ),

            y: dropAlerts.map(
              (a) => a.price
            ),

            type: "scatter",

            mode: "markers",

            name: "Drop",

            marker: {
              color: "#ef4444",
              size: 10,
              symbol: "triangle-down",
            },

            hovertemplate:
              "<b>DROP</b><br>" +
              "₹%{y}<extra></extra>",
          },
        ]}

        layout={{

          autosize: true,

          paper_bgcolor: "transparent",

          plot_bgcolor: "transparent",

          font: {
            color: "#cbd5f5",
          },

          margin: {
            l: 50,
            r: 50,
            t: 10,
            b: 40,
          },

          hovermode: "x unified",

          showlegend: false,

          // X AXIS
          xaxis: {
            showgrid: false,
            zeroline: false,
            color: "#94a3b8",
          },

          // PRICE AXIS
          yaxis: {
            title: "Price",

            showgrid: true,

            gridcolor:
              "rgba(255,255,255,0.04)",

            zeroline: false,

            color: "#94a3b8",
          },

          // VOLUME AXIS
          yaxis2: {
            title: "Volume",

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
    </div>
  );
};

  const renderPage = () => {

    if (activePage === "visualization") {

      return (
        <>

          {/* HEADER */}
          <div className="flex justify-between items-center mb-8">

            <div>

              <h1 className="text-3xl font-bold">
                {symbol} Market Surveillance Dashboard
              </h1>

              <p className="text-sm text-gray-400 mt-1">
                Real-time anomaly monitoring & analytics
              </p>

            </div>

            <div className="flex gap-4 items-center">

              {/* LIVE */}
              <div className="flex items-center gap-2 mr-2">

                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />

                <span className="text-sm text-green-400">
                  Live Monitoring
                </span>

              </div>

              {/* SYMBOL */}
              <select
                value={symbol}
                onChange={(e) =>
                  setSymbol(e.target.value)
                }

                className="
                bg-gray-800
                text-white
                px-3
                py-2
                rounded-lg
                border
                border-slate-700
                "
              >
                {symbols.length > 0 ? (

                  symbols.map((sym, i) => (
                    <option key={i} value={sym}>
                      {sym}
                    </option>
                  ))

                ) : (

                  <option>
                    Loading...
                  </option>

                )}
              </select>

              {/* DATE */}
              <DatePicker
                selected={selectedDate}

                onChange={(date) =>
                  setSelectedDate(date)
                }

                dateFormat="MM/yyyy"

                showMonthYearPicker

                className="
                bg-gray-800
                text-white
                px-4
                py-2
                rounded-lg
                border
                border-slate-700
                w-40
                "
              />
            </div>
          </div>

          {/* KPI */}
          <KPIcards

            stockSummary={stockSummary}

            spikeAlerts={
              alerts.filter(
                (a) =>
                  a.errorType === "SPIKE"
              ).length
            }

            dropAlerts={
              alerts.filter(
                (a) =>
                  a.errorType === "DROP"
              ).length
            }
          />

          {/* MARKET OVERVIEW */}
          <div className="mt-8">
            <CombinedChart alerts={alerts} />
          </div>

          {/* ANALYTICS */}
          <div className="mt-10 mb-4">

            <h2 className="text-xl font-semibold">
              Custom Analytics Widgets
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Add personalized visualizations
            </p>

          </div>

          {/* BUTTONS */}
          <div className="flex gap-3 flex-wrap">

            <button
              onClick={() =>
                addChart("price-line")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Price Line
            </button>

            <button
              onClick={() =>
                addChart("price-area")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Price Area
            </button>

            <button
              onClick={() =>
                addChart("price-scatter")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Price Scatter
            </button>

            <button
              onClick={() =>
                addChart("volume-bar")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Volume Bar
            </button>

            <button
              onClick={() =>
                addChart("volume-area")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Volume Area
            </button>

            <button
              onClick={() =>
                addChart("pie")
              }

              className="
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-full
              text-sm
              transition-all
              duration-300
              "
            >
              + Trade Distribution
            </button>
          </div>

          {/* GRID */}
          <div className="mt-6 grid md:grid-cols-2 gap-6">

            {charts.map((chart) => (

              <div
                key={chart.id}
                className="relative"
              >

                <button
                  onClick={() =>
                    removeChart(chart.id)
                  }

                  className="
                  absolute
                  top-2
                  right-2
                  bg-red-500
                  hover:bg-red-600
                  px-2
                  py-1
                  rounded
                  text-sm
                  z-10
                  "
                >
                  ✕
                </button>

                <div className="bg-gray-900 p-4 rounded-2xl shadow-lg">
                  {renderChart(chart)}
                </div>

              </div>
            ))}
          </div>

          {/* EMPTY */}
          {priceData.length === 0 && (
            <p className="text-gray-400 mt-6">
              No market data available
            </p>
          )}
        </>
      );
    }

    if (activePage === "status") {
      return <Status />;
    }

    if (activePage === "alert") {
      return <Alert />;
    }
  };

  return (
    <div className="flex bg-[#0f172a] text-white min-h-screen">

      {/* SIDEBAR */}
      <div
        className={`
        bg-[#1e293b]
        transition-all
        duration-300
        ${isSidebarOpen ? "w-56 p-6" : "w-16 p-3"}
        `}
      >

        {/* TOP */}
        <div className="flex items-center justify-between mb-8">

          <h2
            className={`
            text-xl
            font-bold
            ${!isSidebarOpen && "hidden"}
            `}
          >
            Dashboard
          </h2>

          <button
            onClick={() =>
              setIsSidebarOpen(!isSidebarOpen)
            }

            className="
            bg-slate-700
            px-2
            py-1
            rounded
            hover:bg-slate-600
            "
          >
            ☰
          </button>
        </div>

        {/* NAVIGATION */}
        <ul className="space-y-4">

          <li
            onClick={() =>
              setActivePage("visualization")
            }

            className="
            cursor-pointer
            hover:text-blue-400
            transition
            "
          >
            {isSidebarOpen
              ? "Market Monitoring"
              : "📊"}
          </li>

          <li
            onClick={() =>
              setActivePage("status")
            }

            className="
            cursor-pointer
            hover:text-blue-400
            transition
            "
          >
            {isSidebarOpen
              ? "System Status"
              : "📈"}
          </li>

          <li
            onClick={() =>
              setActivePage("alert")
            }

            className="
            cursor-pointer
            hover:text-blue-400
            transition
            "
          >
            {isSidebarOpen
              ? "Alerts Engine"
              : "🚨"}
          </li>

        </ul>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-4 md:p-6 overflow-auto">
        {renderPage()}
      </div>

    </div>
  );
}

export default App;