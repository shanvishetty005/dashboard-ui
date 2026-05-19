import React, { memo } from "react";
import { motion } from "framer-motion";

// =========================================
// HELPERS
// =========================================

const formatNumber = (num) => {
  if (num === null || num === undefined || Number.isNaN(num)) return "--";
  return new Intl.NumberFormat().format(num);
};

// Compact for huge values like volume: 2.26Cr, 8.7L, etc.
const formatCompact = (num) => {
  if (num === null || num === undefined || Number.isNaN(num)) return "--";
  const n = Number(num);
  const abs = Math.abs(n);
  if (abs >= 1e7) return `${(n / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${(n / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(2)} K`;
  return new Intl.NumberFormat().format(n);
};

const formatPercent = (n) => {
  if (n === null || n === undefined || Number.isNaN(n)) return "0.00%";
  const fixed = Number(n).toFixed(2);
  return `${fixed > 0 ? "+" : ""}${fixed}%`;
};

// Build smooth (Catmull-Rom → Bezier) sparkline path from numeric array
const buildSparkline = (
  values,
  w = 120,
  h = 40
) => {

  const safeValues =
    Array.isArray(values)
      ? values
      : [];

  const arr = safeValues.filter(
    (v) =>
      typeof v === "number" &&
      !Number.isNaN(v)
  );
  if (arr.length < 2) return { line: "", up: true };

  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = max - min || 1;
  const stepX = w / (arr.length - 1);

  const pts = arr.map((v, i) => [
    i * stepX,
    h - 4 - ((v - min) / range) * (h - 8),
  ]);

  // Smooth bezier path
  let line = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const cx = (x1 + x2) / 2;
    line += ` Q${cx},${y1} ${cx},${(y1 + y2) / 2} T${x2},${y2}`;
  }

  const up = arr[arr.length - 1] >= arr[0];
  return { line, up };
};

// =========================================
// CARD (lifted out — defined ONCE, not per render)
// =========================================
function Card({
  darkMode,
  title,
  value,
  color,
  glow,
  percent,
  trend,
  sparkValues,
}) {
const safeSpark = Array.isArray(sparkValues)
  ? sparkValues.slice(-10)
  : [];

const { line } = buildSparkline(safeSpark);

  // If no real spark data, fall back gracefully to flat path
  const hasSpark = !!line;
  const trendUp = trend === "up";
  // Light, soft colors for a pleasing dotted look
  const stroke = trendUp
    ? "rgba(134, 239, 172, 0.85)" // light emerald
    : "rgba(252, 165, 165, 0.85)"; // light rose

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 240, damping: 20 }}
      className={`
group relative overflow-hidden rounded-3xl
backdrop-blur-xl p-5 shadow-xl min-h-[180px]
transition-colors duration-300

${
  darkMode
    ? "border border-white/10 bg-gradient-to-br from-[#0f172a] via-[#071028] to-[#020817] hover:border-white/20"
    : "border border-slate-200 bg-white hover:border-slate-300"
}
`}
      

    >
      {/* radial glow */}
      <div
        className={`pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full opacity-30 blur-3xl bg-gradient-to-br ${glow}`}
      />

      {/* header */}
      <div className="relative z-10 flex justify-between items-start gap-3">
        <div className="min-w-0">
          <p
  className={`text-[11px] uppercase tracking-[0.12em] font-medium ${
    darkMode ? "text-slate-400" : "text-slate-500"
  }`}
>
            {title}
          </p>
          <h2
            className={`mt-3 font-bold tracking-tight truncate ${color} ${
              String(value).length > 12
                ? "text-xl"
                : String(value).length > 9
                ? "text-2xl"
                : "text-3xl"
            }`}
            title={String(value)}
          >
            {value}
          </h2>
        </div>

        <div
          className={`shrink-0 flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${
            trendUp
              ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/20"
              : "text-red-300 bg-red-500/10 border-red-500/20"
          }`}
        >
          <span aria-hidden>{trendUp ? "▲" : "▼"}</span>
          <span>{percent}</span>
        </div>
      </div>

      {/* sparkline */}
      <div className="relative z-10 mt-5">
        <svg
          viewBox="0 0 120 40"
          preserveAspectRatio="none"
          className="w-full h-12"
        >
          {hasSpark ? (
            <path
              d={line}
              fill="none"
              stroke={stroke}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1.5 3"
            />
          ) : (
            <path
              d="M0 28 Q24 22 48 26 T96 20 T120 14"
              fill="none"
              stroke={stroke}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="1.5 3"
              opacity="0.45"
            />
          )}
        </svg>
      </div>

      {/* bottom accent */}
      <div
        className={`absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r ${glow}`}
      />
    </motion.div>
  );
}

function KPIcards({
  darkMode,
  stockSummary = {},
  priceData = [],
  volumeData = [],
  spikeAlerts = 0,
  dropAlerts = 0,
}) {

// =========================================
// METRIC COMPUTATIONS
// =========================================

const prices = Array.isArray(priceData)
  ? priceData
      .map((p) => Number(p?.price))
      .filter((n) => !Number.isNaN(n))
  : [];

const volumes = Array.isArray(volumeData)
  ? volumeData
      .map((v) => Number(v?.volume))
      .filter((n) => !Number.isNaN(n))
  : [];

const ltp =
  Number(stockSummary?.ltp) ||
  prices[prices.length - 1] ||
  0;

// NOTE: avoid Math.max(...prices) / Math.min(...prices) — with realtime
// ClickHouse data `prices` can hold tens of thousands of points and the
// argument spread overflows the JS call stack ("Maximum call stack size
// exceeded"). Use a single reduce pass instead.
let computedHigh = -Infinity;
let computedLow = Infinity;
for (let i = 0; i < prices.length; i++) {
  const p = prices[i];
  if (p > computedHigh) computedHigh = p;
  if (p < computedLow) computedLow = p;
}

const high =
  Number(stockSummary?.high) ||
  (prices.length ? computedHigh : 0);

const low =
  Number(stockSummary?.low) ||
  (prices.length ? computedLow : 0);

const volume =
  Number(stockSummary?.volume) ||
  (volumes.length ? volumes[volumes.length - 1] : 0);

const totalTrades =
  Number(stockSummary?.totalTrades) || 0;

const apiChange =
  Number(stockSummary?.changePercent) || 0;

// % from first price to current LTP
const baselinePrice = prices[0];

const ltpDelta =
  baselinePrice && baselinePrice !== 0
    ? ((ltp - baselinePrice) / baselinePrice) * 100
    : apiChange;

const highDelta =
  ltp && ltp !== 0
    ? ((high - ltp) / ltp) * 100
    : 0;

const lowDelta =
  ltp && ltp !== 0
    ? ((low - ltp) / ltp) * 100
    : 0;

let volumeDelta = 0;

if (volumes.length >= 2) {
  const prev = volumes[volumes.length - 2];
  const curr = volumes[volumes.length - 1];

  if (prev !== 0) {
    volumeDelta = ((curr - prev) / prev) * 100;
  }
}

let tradesDelta = 0;

if (totalTrades && prices.length > 0) {
  const avgPerTick =
    totalTrades / Math.max(prices.length, 1);

  tradesDelta =
    ((avgPerTick - 100) / 100) * 100;
}

const metrics = {
  ltp,
  high,
  low,
  volume,
  totalTrades,
  apiChange,
  ltpDelta,
  highDelta,
  lowDelta,
  volumeDelta,
  tradesDelta,
  priceSpark: prices.slice(-10),
  volumeSpark: volumes.slice(-10),
};

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-5">
      <Card
        darkMode={darkMode}
        title="Last Traded Price"
        value={`₹ ${formatNumber(metrics.ltp)}`}
        percent={formatPercent(metrics.ltpDelta)}
        trend={metrics.ltpDelta >= 0 ? "up" : "down"}
        color="text-cyan-400"
        glow="from-cyan-500/30 to-blue-500/5"
        sparkValues={metrics.priceSpark}
      />

      <Card
        darkMode={darkMode}
        title="Day High"
        value={`₹ ${formatNumber(metrics.high)}`}
        percent={formatPercent(metrics.highDelta)}
        trend={metrics.highDelta >= 0 ? "up" : "down"}
        color="text-emerald-400"
        glow="from-emerald-500/30 to-green-500/5"
        sparkValues={metrics.priceSpark}
      />

      <Card
        darkMode={darkMode}
        title="Day Low"
        value={`₹ ${formatNumber(metrics.low)}`}
        percent={formatPercent(metrics.lowDelta)}
        trend={metrics.lowDelta >= 0 ? "up" : "down"}
        color="text-rose-400"
        glow="from-rose-500/30 to-pink-500/5"
        sparkValues={metrics.priceSpark}
      />

      <Card
        darkMode={darkMode}
        title="Volume"
        value={formatCompact(metrics.volume)}
        percent={formatPercent(metrics.volumeDelta)}
        trend={metrics.volumeDelta >= 0 ? "up" : "down"}
        color="text-amber-400"
        glow="from-amber-500/30 to-orange-500/5"
        sparkValues={metrics.volumeSpark}
      />

      <Card
        darkMode={darkMode}
        title="Total Trades"
        value={formatNumber(metrics.totalTrades)}
        percent={formatPercent(metrics.tradesDelta)}
        trend={metrics.tradesDelta >= 0 ? "up" : "down"}
        color="text-sky-400"
        glow="from-sky-500/30 to-cyan-500/5"
        sparkValues={metrics.volumeSpark}
      />

      <Card
        darkMode={darkMode}
        title="Change %"
        value={formatPercent(metrics.apiChange)}
        percent={`${spikeAlerts}↑ / ${dropAlerts}↓`}
        trend={metrics.apiChange >= 0 ? "up" : "down"}
        color={metrics.apiChange >= 0 ? "text-emerald-400" : "text-rose-400"}
        glow={
          metrics.apiChange >= 0
            ? "from-emerald-500/30 to-green-500/5"
            : "from-rose-500/30 to-red-500/5"
        }
        sparkValues={metrics.priceSpark}
      />
    </div>
  );
}

export default KPIcards;
