import { memo, useEffect, useMemo, useState } from "react";
import {
  downsamplePrice,
  downsampleVolume,
} from "./utils/downsample";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import ChartWorkspace from "./components/workspace/ChartWorkspace";
//import ChartWidget from "./components/workspace/ChartWidget";
//import WidgetToolbar from "./components/workspace/WidgetToolbar";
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
import RulesUpload from "./pages/RulesUpload";
import Sidebar from "./components/Sidebar";
import Plot from "react-plotly.js";

function App() {

  const [priceData, setPriceData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const [alerts, setAlerts] = useState([]);
  const [allSymbols, setAllSymbols] =
  useState([]);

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

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [charts, setCharts] = useState([]);

  const [darkMode, setDarkMode] = useState(true);



  const [widgets, setWidgets] = useState([]);
  const addWidget = (type) => {
  setWidgets((prev) => [
    ...prev,
    {
      id: Date.now(),
      type,
    },
  ]);
};

  // Responsive Sidebar
  useEffect(() => {

    const handleResize = () => {

      if (window.innerWidth < 768) {
        setSidebarOpen(false);

      } else {
        setSidebarOpen(true);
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
  // Polling is gated on activePage so it does NOT keep firing 5 API calls
  // every 5 s while the user is on Rules / Status / Alert pages. Each fetch
  // setState used to cascade a full App re-render (which includes the
  // entire visualization JSX tree), making non-visualization pages feel
  // sluggish/stuck.
  useEffect(() => {

    if (!symbol) return;
    if (activePage !== "visualization") return;

    // Drop stale data immediately on symbol/date change so the user gets
    // instant visual feedback (charts blank out) instead of staring at the
    // previous symbol's data while the new fetch resolves.
    setPriceData([]);
    setVolumeData([]);
    setPieData([]);
    setAlerts([]);

    let cancelled = false;

    const fetchData = () => {

      const formattedMonth =
        formatMonth(selectedDate);

      // PRICE TREND
      // Downsample at the source: with ~3000 tx/s the raw payload can be
      // tens of thousands of points. Bucket per minute + cap so every
      // chart downstream gets a small, stable-size dataset.
      getPriceTrend(symbol, formattedMonth).then((d) => {
        if (cancelled) return;
        setPriceData(downsamplePrice(d));
      });

      // VOLUME TREND
      getVolumeTrend(symbol, formattedMonth).then((d) => {
        if (cancelled) return;
        setVolumeData(downsampleVolume(d));
      });

      // PIE DATA
      getTradeDistribution(symbol).then((d) => {
        if (cancelled) return;
        setPieData(d);
      });

      // STOCK SUMMARY
      Promise.all([
        getStockSummary(symbol),
        getTotalVolume(symbol),
      ]).then(([summaryData, totalVolume]) => {
        if (cancelled) return;
        setStockSummary({
          ...summaryData,
          volume: totalVolume || 0,
        });
      });

      // ALERTS
      // getLatestAlerts(type) filters by ALERT TYPE, not by symbol.
      // Pass empty string to get ALL alerts, then filter by symbol client-side.
      getLatestAlerts("").then((data) => {
        if (cancelled) return;
        const alertData = data?.data || data || [];
        const filteredAlerts = alertData.filter(
          (a) => a.symbol === symbol
        );
        setAlerts(filteredAlerts);
      });
    };

    fetchData();

    const interval = setInterval(fetchData, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };

  }, [symbol, selectedDate, activePage]);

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
  // NOTE: this component is defined inside App for closure access to
  // priceData/volumeData. The expensive per-minute aggregation below is
  // wrapped in useMemo so it only re-runs when those arrays change
  // (priceData/volumeData are already downsampled at fetch time, so this
  // stays cheap). Same for the alert filtering.
const CombinedChart = ({
  alerts,
  darkMode,
}) => {
  // Aggregate price + volume per minute (memoized).
  const { px, py, vy } = useMemo(() => {
    const groupedData = {};

    priceData.forEach((p, index) => {
      const time = new Date(p.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (!groupedData[time]) {
        groupedData[time] = { prices: [], volume: 0 };
      }

      groupedData[time].prices.push(p.price);

      if (volumeData[index]) {
        groupedData[time].volume += volumeData[index].volume || 0;
      }
    });

    const processed = Object.keys(groupedData)
      .slice(-12)
      .map((time) => ({
        time,
        price:
          groupedData[time].prices.reduce((a, b) => a + b, 0) /
          groupedData[time].prices.length,
        volume: groupedData[time].volume,
      }));

    return {
      px: processed.map((d) => d.time),
      py: processed.map((d) => Number(d.price.toFixed(2))),
      vy: processed.map((d) => d.volume),
    };
  }, [priceData, volumeData]);

  // ALERTS (memoized)
  const { spikeAlerts, dropAlerts } = useMemo(() => ({
    spikeAlerts: alerts.filter((a) => a.errorType === "SPIKE"),
    dropAlerts: alerts.filter((a) => a.errorType === "DROP"),
  }), [alerts]);

  const formatTime = (t) =>
    new Date(t).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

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
        ? "bg-[#071028] border-cyan-500/10"
        : "bg-white border-slate-200"
    }
  `}
>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">

        <div>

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
<div
  className="
    flex
    justify-between
    items-start
    flex-wrap
    gap-4
    mb-8
  "
>

  {/* LEFT */}
  <div>

    <h1
      className={`
        text-3xl
        font-bold

        ${
          darkMode
            ? "text-white"
            : "text-slate-900"
        }
      `}
    >
      Market Surveillance Dashboard
    </h1>

    <p
      className={`
        mt-1
        text-sm

        ${
          darkMode
            ? "text-slate-400"
            : "text-slate-500"
        }
      `}
    >
      Real-time anomaly monitoring & analytics
    </p>

  </div>

  {/* RIGHT CONTROLS */}
  <div className="flex gap-3 items-center flex-wrap">

    {/* LIVE STATUS */}
    <div
      className={`
        px-4
        py-2
        rounded-xl
        text-sm
        font-medium

        ${
          darkMode
            ? "bg-green-500/10 text-green-400 border border-green-500/20"
            : "bg-green-100 text-green-700 border border-green-200"
        }
      `}
    >
      ● Live Monitoring
    </div>

    {/* DARK MODE */}
    <button
      onClick={() =>
        setDarkMode(!darkMode)
      }

      className={`
        px-4
        py-2
        rounded-xl
        border
        text-sm
        font-medium
        transition-all
        duration-300

        ${
          darkMode
            ? `
              bg-[#0f172a]
              text-white
              border-cyan-500/20
              hover:bg-cyan-500/10
            `
            : `
              bg-white
              text-slate-900
              border-slate-300
              hover:bg-slate-100
            `
        }
      `}
    >
      {darkMode ? "☀️ Light" : "🌙 Dark"}
    </button>

    {/* SYMBOL */}
    <select
      value={symbol}

      onChange={(e) =>
        setSymbol(e.target.value)
      }

      className={`
        px-4
        py-2
        rounded-xl
        border
        outline-none

        ${
          darkMode
            ? `
              bg-[#0f172a]
              text-white
              border-cyan-500/10
            `
            : `
              bg-white
              text-slate-900
              border-slate-300
            `
        }
      `}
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

      className={`
        px-4
        py-2
        rounded-xl
        border
        outline-none
        w-40

        ${
          darkMode
            ? `
              bg-[#0f172a]
              text-white
              border-cyan-500/10
            `
            : `
              bg-white
              text-slate-900
              border-slate-300
            `
        }
      `}
    />

  </div>

</div>

          {/* KPI */}
          <KPIcards

            stockSummary={stockSummary}
            priceData={priceData}
            volumeData={volumeData}
            darkMode={darkMode}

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
            <CombinedChart
              alerts={alerts}
              darkMode={darkMode}
            />
          </div>



  {/* WORKSPACE */}
  <ChartWorkspace
    widgets={widgets}
    setWidgets={setWidgets}
    priceData={priceData}
    volumeData={volumeData}
    tradeDistribution={pieData}
    alerts={alerts}
    stockSummary={stockSummary}
    darkMode={darkMode}
  />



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

                <div
  className={`
    p-4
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
  {renderChart(chart)}
</div>

              </div>
            ))}
          </div>

          {/* EMPTY */}
          {priceData.length === 0 && (
  <p
    className={`
      mt-6
      text-sm

      ${
        darkMode
          ? "text-slate-400"
          : "text-slate-500"
      }
    `}
  >
    No market data available
  </p>
)}
        </>
      );
    }

    if (activePage === "status") {
      return <Status 
      darkMode={darkMode}
      setDarkMode={setDarkMode}/>;
    }

    if (activePage === "alert") {
      return <Alert
      darkMode={darkMode}
      setDarkMode={setDarkMode} />;
    }
    if (activePage === "rules") {
      return (
      <RulesUpload />
    )
  }
  };

return (
  <div
  className={`
    flex
    min-h-screen
    transition-all
    duration-500

    ${
      darkMode
        ? "bg-[#020817] text-white"
        : "bg-[#f1f5f9] text-slate-900"
    }
  `}
>

    <Sidebar
  setActivePage={setActivePage}
  open={sidebarOpen}
  setOpen={setSidebarOpen}
/>

    {/* MAIN */}
  <div
  className={`
    flex-1
    transition-all
    duration-300
    ${sidebarOpen ? "ml-[240px]" : "ml-[80px]"}
    p-4
    md:p-6
    overflow-auto
    relative
    min-h-screen

    ${
      darkMode
        ? "bg-[#020817] text-white"
        : "bg-slate-100 text-slate-900"
    }
  `}
>

  {/* BACKGROUND GLOWS */}

{darkMode && (
  <>
    <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none" />

    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[140px] rounded-full pointer-events-none" />
  </>
)}



      {renderPage()}
    </div>

  </div>
);
}

export default App;