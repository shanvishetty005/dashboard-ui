import { useEffect } from "react";
import { useMarketStore } from "../store/marketStore";

export default function useRealtimeData(symbol = "AAPL") {
  const {
    setLatestPrice,
    setTotalTrades,
    setTotalVolume,
  } = useMarketStore();

  useEffect(() => {
    const ws = new WebSocket(
      `ws://localhost:8080/ws?symbol=${symbol}`
    );

    ws.onopen = () => {
      console.log("✅ WebSocket Connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        setLatestPrice(data.latestPrice || 0);
        setTotalTrades(data.totalTrades || 0);
        setTotalVolume(data.totalVolume || 0);

      } catch (err) {
        console.error("Socket Parse Error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("WebSocket Error:", err);
    };

    ws.onclose = () => {
      console.log("❌ WebSocket Closed");
    };

    return () => {
      ws.close();
    };
  }, [symbol]);
}