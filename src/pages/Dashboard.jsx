import React, { useEffect, useState } from "react";
import KPICards from "../components/KPICards";
import PriceChart from "../components/PriceChart";
import VolumeChart from "../components/VolumeChart";
import PieChart from "../components/PieChart";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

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

  const [data, setData] = useState({
    totalTrades: 0,
    totalVolume: 0,
    latestPrice: 0,
  });

  const [priceData, setPriceData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [pieData, setPieData] = useState([]);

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
    <div style={{ padding: "20px" }}>
      
      {/*  Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1 style={{ fontSize: "22px", fontWeight: "bold" }}>
          Stock Dashboard
        </h1>

        {/*  Controls */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          
          {/* Symbol */}
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "6px",
              background: "#1f2937",
              color: "white",
              border: "1px solid #374151",
            }}
          >
            <option value="BSE">BSE</option>
            <option value="TCS">TCS</option>
            <option value="INFY">INFY</option>
          </select>

          {/* DATE PICKER FIXED */}
          <DatePicker
            selected={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            dateFormat="MM/yyyy"
            showMonthYearPicker
            placeholderText="Select Month"
            className="bg-gray-800 text-white px-4 py-2 rounded border border-gray-600 w-40"
            popperClassName="z-50"
            portalId="root-portal"
          />
        </div>
      </div>

      {/* KPI */}
      <KPICards data={data} />

      {/* Charts */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          marginTop: "20px",
        }}
      >
        <PriceChart data={priceData} />
        <VolumeChart data={volumeData} />
      </div>

      {/* Pie */}
      <div style={{ marginTop: "20px" }}>
        <PieChart data={pieData} />
      </div>
    </div>
  );
};

export default Dashboard;