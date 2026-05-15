// src/hooks/useMarketData.js

import { useEffect } from "react";

import {

  getStockSummary,
  getPriceTrend,
  getVolumeTrend,
  getTradeDistribution,
  getLatestAlerts,
  getSymbols,
  getLatestPrice,
  getTotalTrades,
  getTotalVolume,
  getAlertTypeCount,

} from "../utils/api";

import {
  useMarketStore,
} from "../store/marketStore";

function useMarketData() {

  // =========================================
  // STORE
  // =========================================

  const {

    selectedSymbol,
    selectedMonth,

    setStockSummary,
    setPriceData,
    setVolumeData,
    setTradeDistribution,
    setAlerts,
    setSymbols,
    setLatestPrice,
    setTotalTrades,
    setTotalVolume,
    setAlertCounts,

    setLoading,
    setError,

  } = useMarketStore();

  // =========================================
  // FETCH ALL DATA
  // =========================================

  useEffect(() => {

    const fetchMarketData =
      async () => {

        try {

          setLoading(true);

          // ===================================
          // API CALLS
          // ===================================

          const [

            stockSummary,
            priceTrend,
            volumeTrend,
            tradeDistribution,
            alerts,
            symbols,
            latestPrice,
            totalTrades,
            totalVolume,
            alertCounts,

          ] = await Promise.all([

            getStockSummary(
              selectedSymbol
            ),

            getPriceTrend(
              selectedSymbol,
              selectedMonth
            ),

            getVolumeTrend(
              selectedSymbol,
              selectedMonth
            ),

            getTradeDistribution(
              selectedSymbol
            ),

            getLatestAlerts(
              selectedSymbol
            ),

            getSymbols(),

            getLatestPrice(
              selectedSymbol
            ),

            getTotalTrades(),

            getTotalVolume(
              selectedSymbol
            ),

            getAlertTypeCount(
              selectedSymbol
            ),

          ]);

          // ===================================
          // UPDATE STORE
          // ===================================

          setStockSummary(
            stockSummary
          );

          setPriceData(
            priceTrend
          );

          setVolumeData(
            volumeTrend
          );

          setTradeDistribution(
            tradeDistribution
          );

          setAlerts(alerts);

          setSymbols(symbols);

          setLatestPrice(
            latestPrice
          );

          setTotalTrades(
            totalTrades
          );

          setTotalVolume(
            totalVolume
          );

          setAlertCounts(
            alertCounts
          );

          setError(null);

        } catch (err) {

          console.error(
            "MARKET DATA ERROR:",
            err
          );

          setError(
            "Failed to fetch market data"
          );

        } finally {

          setLoading(false);
        }
      };

    // INITIAL FETCH
    fetchMarketData();

    // =======================================
    // AUTO REFRESH
    // =======================================

    const interval =
      setInterval(
        fetchMarketData,
        5000
      );

    return () =>
      clearInterval(interval);

  }, [

    selectedSymbol,
    selectedMonth,

    setStockSummary,
    setPriceData,
    setVolumeData,
    setTradeDistribution,
    setAlerts,
    setSymbols,
    setLatestPrice,
    setTotalTrades,
    setTotalVolume,
    setAlertCounts,

    setLoading,
    setError,
  ]);
}

export default useMarketData;