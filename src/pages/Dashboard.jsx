import React, { useEffect, useState } from "react";
import KPICards from "../components/KPICards";
import PriceChart from "../components/PriceChart";
import VolumeChart from "../components/VolumeChart";
import PieChart from "../components/PieChart";
import CombinedChart from "../components/CombinedChart";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


import useMarketData
from "../hooks/useMarketData";


import {
  getVolumeTrend,
  getPriceTrend,
  getTotalTrades,
  getTotalVolume,
  getLatestPrice,
  getTradeDistribution,
} from "../utils/api";

const Dashboard = () => {
  const [symbol, setSymbol] = useState("AAPL");
  const [selectedDate, setSelectedDate] = useState(new Date());

  // DARK MODE
  const [darkMode, setDarkMode] = useState(true);

  useMarketData();
  
  const [data, setData] = useState({
    totalTrades: 0,
    totalVolume: 0,
    latestPrice: 0,
  });

  const [priceData, setPriceData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const [widgets, setWidgets] = useState([]);
  
  const loadData = async () => {
    try {
      const [
        totalTrades,
        totalVolume,
        latestPrice,
        volumeTrend,
        priceTrend,
        tradeDistribution,
      ] = await Promise.all([
        getTotalTrades(),
        getTotalVolume(),
        getLatestPrice(symbol),
        getVolumeTrend(symbol, selectedDate),
        getPriceTrend(symbol, selectedDate),
        getTradeDistribution(),
      ]);

      setData({
        totalTrades,
        totalVolume,
        latestPrice: latestPrice?.price || 0,
      });

      setVolumeData(volumeTrend || []);
      setPriceData(priceTrend || []);
      setPieData(tradeDistribution || []);
    } catch (err) {
      console.error("Dashboard Load Error:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, [symbol, selectedDate]);

  return (
    <div
      className={`
        min-h-screen
        p-6
        transition-all
        duration-300

        ${
          darkMode
            ? "bg-[#020817] text-white"
            : "bg-slate-100 text-slate-900"
        }
      `}
    >

      {/* HEADER */}
      <div
        className="
          flex
          justify-between
          items-start
          flex-wrap
          gap-4
          mb-6
        "
      >

        {/* LEFT */}
        <div>

          <h1
            className={`
              text-4xl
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
              mt-2

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-600"
              }
            `}
          >
            Real-time anomaly monitoring & analytics
          </p>

        </div>

        {/* RIGHT CONTROLS */}
        <div className="flex items-center gap-3 flex-wrap">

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

          {/* DARK/LIGHT BUTTON */}
          <button
            onClick={() => setDarkMode(!darkMode)}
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
            onChange={(e) => setSymbol(e.target.value)}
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
            <option value="BSE">BSE</option>
            <option value="TCS">TCS</option>
            <option value="INFY">INFY</option>
          </select>

          {/* DATE PICKER */}
          <DatePicker
            selected={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            dateFormat="MM/yyyy"
            showMonthYearPicker
            placeholderText="Select Month"
            popperClassName="z-50"
            portalId="root-portal"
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
      <KPICards
        data={data}
        darkMode={darkMode}
      />

      {/* COMBINED CHART */}
      <div className="mt-6">
        <CombinedChart
          priceData={priceData}
          volumeData={volumeData}
          darkMode={darkMode}
        />
      </div>

      {/* SMALL CHARTS */}
      <div
        className="
          flex
          gap-6
          flex-wrap
          mt-6
        "
      >
        <PriceChart
          data={priceData}
          darkMode={darkMode}
        />

        <VolumeChart
          data={volumeData}
          darkMode={darkMode}
        />
      </div>

      {/* PIE CHART */}
      <div className="mt-6">
        <PieChart
          data={pieData}
          darkMode={darkMode}
        />
      </div>

    </div>
  );
};

export default Dashboard;