import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { chartRegistry } from "./chartRegistry";

// =========================================
// CATEGORY METADATA
// =========================================
const CATEGORY_META = {
  all: { label: "All", icon: "◫" },
  price: { label: "Price", icon: "₹" },
  volume: { label: "Volume", icon: "▥" },
  distribution: { label: "Distribution", icon: "◔" },
  advanced: { label: "Advanced", icon: "✦" },
  market: { label: "Market Structure", icon: "◈" },
  alerts: { label: "Alerts", icon: "⚠" },
  fusion: { label: "Fusion", icon: "⛓" },
};

// =========================================
// SPARKLINE PREVIEW THUMBNAIL
// =========================================
function ChartPreview({ type, darkMode }) {
  // Deterministic pseudo-data per type for consistent thumbnails.
  const seed = type
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const rand = (i) => {
    const x = Math.sin(seed + i * 13.37) * 10000;
    return x - Math.floor(x);
  };

  const w = 240;
  const h = 90;
  const points = 14;

  // line / area path
  const linePts = Array.from({ length: points }, (_, i) => {
    const x = (i / (points - 1)) * w;
    const y = 12 + rand(i) * (h - 24);
    return [x, y];
  });
  const linePath = linePts
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(" ");
  const areaPath = `${linePath} L${w},${h} L0,${h} Z`;

  const accent =
    type.startsWith("volume") || type === "cumulative-volume"
      ? "#f59e0b"
      : type.startsWith("price") || type === "moving-average"
      ? "#06b6d4"
      : type === "pie"
      ? "#a855f7"
      : type === "combined-chart"
      ? "#22c55e"
      : type === "candlestick"
      ? "#ef4444"
      : type === "heatmap"
      ? "#3b82f6"
      : type === "alert-timeline"
      ? "#10b981"
      : type === "spike-drop"
      ? "#f43f5e"
      : type === "momentum"
      ? "#8b5cf6"
      : type === "day-range"
      ? "#0ea5e9"
      : "#06b6d4";

  const stroke = accent;
  const fillTop = `${accent}55`;
  const fillBottom = `${accent}00`;

  const renderBody = () => {
    if (type === "price-line") {
      // Clean line only — no area fill
      return (
        <g>
          <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth={2.5} strokeLinecap="round" />
          {linePts.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={2} fill="#06b6d4" opacity={0.6} />
          ))}
        </g>
      );
    }

    if (type === "price-area") {
      // Gradient fill area
      const gradId = `g-${type}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d466" />
              <stop offset="100%" stopColor="#06b6d400" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth={2} />
        </g>
      );
    }

    if (type === "volume-area") {
      const gradId = `g-${type}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b55" />
              <stop offset="100%" stopColor="#f59e0b00" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={linePath} fill="none" stroke="#f59e0b" strokeWidth={2} />
        </g>
      );
    }

    if (type === "pie") {
      const cx = w / 2;
      const cy = h / 2;
      const r = h / 2 - 8;
      const slices = [0.35, 0.25, 0.2, 0.12, 0.08];
      const colors = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#a855f7"];
      let start = -Math.PI / 2;
      return slices.map((s, i) => {
        const end = start + s * Math.PI * 2;
        const x1 = cx + r * Math.cos(start);
        const y1 = cy + r * Math.sin(start);
        const x2 = cx + r * Math.cos(end);
        const y2 = cy + r * Math.sin(end);
        const large = s > 0.5 ? 1 : 0;
        const d = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
        start = end;
        return <path key={i} d={d} fill={colors[i]} opacity={0.85} />;
      });
    }

    if (type === "heatmap") {
      const cols = 10;
      const rows = 5;
      const cellW = w / cols;
      const cellH = h / rows;
      return Array.from({ length: cols * rows }, (_, i) => {
        const v = rand(i);
        return (
          <rect
            key={i}
            x={(i % cols) * cellW}
            y={Math.floor(i / cols) * cellH}
            width={cellW - 1}
            height={cellH - 1}
            fill={accent}
            opacity={0.15 + v * 0.7}
          />
        );
      });
    }

    if (type === "candlestick") {
      return linePts.slice(0, 10).map((p, i) => {
        const cx = (i / 9) * w + 10;
        const open = 20 + rand(i) * (h - 40);
        const close = 20 + rand(i + 100) * (h - 40);
        const high = Math.min(open, close) - 6 - rand(i + 200) * 6;
        const low = Math.max(open, close) + 6 + rand(i + 300) * 6;
        const up = close < open;
        const color = up ? "#22c55e" : "#ef4444";
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={high} y2={low} stroke={color} strokeWidth={1} />
            <rect
              x={cx - 4}
              y={Math.min(open, close)}
              width={8}
              height={Math.abs(close - open) || 2}
              fill={color}
            />
          </g>
        );
      });
    }

    if (type === "price-scatter") {
      return linePts.map((p, i) => (
        <circle
          key={i}
          cx={p[0]}
          cy={p[1]}
          r={3 + rand(i + 50) * 3}
          fill={accent}
          opacity={0.75}
        />
      ));
    }

    if (type === "volume-bar") {
      const cols = 12;
      const cellW = w / cols;
      return Array.from({ length: cols }, (_, i) => {
        const v = rand(i) * (h - 16);
        return (
          <rect
            key={i}
            x={i * cellW + 2}
            y={h - v - 4}
            width={cellW - 4}
            height={v}
            rx={2}
            fill={accent}
            opacity={0.8}
          />
        );
      });
    }

    if (type === "combined-chart") {
      // bars + line
      const cols = 10;
      const cellW = w / cols;
      const bars = Array.from({ length: cols }, (_, i) => {
        const v = rand(i) * (h - 30);
        return (
          <rect
            key={`b${i}`}
            x={i * cellW + 4}
            y={h - v - 4}
            width={cellW - 8}
            height={v}
            rx={2}
            fill="#f59e0b"
            opacity={0.4}
          />
        );
      });
      return (
        <g>
          {bars}
          <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth={2.5} />
        </g>
      );
    }

    if (type === "alert-timeline") {
      // line with triangle markers (spikes up green, drops down red)
      const gradId = `g-${type}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b98155" />
              <stop offset="100%" stopColor="#10b98100" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={linePath} fill="none" stroke="#10b981" strokeWidth={2} />
          {/* Spike markers */}
          <polygon points="60,20 55,30 65,30" fill="#22c55e" />
          <polygon points="120,15 115,25 125,25" fill="#22c55e" />
          {/* Drop markers */}
          <polygon points="90,55 85,45 95,45" fill="#ef4444" />
          <polygon points="180,60 175,50 185,50" fill="#ef4444" />
        </g>
      );
    }

    if (type === "spike-drop") {
      // 4 colored bars side by side
      const barData = [
        { x: 30, h: 55, color: "#22c55e" },
        { x: 80, h: 40, color: "#ef4444" },
        { x: 130, h: 30, color: "#a855f7" },
        { x: 180, h: 20, color: "#f59e0b" },
      ];
      return (
        <g>
          {barData.map((b, i) => (
            <rect key={i} x={b.x} y={h - b.h - 4} width={30} height={b.h} rx={4} fill={b.color} opacity={0.85} />
          ))}
        </g>
      );
    }

    if (type === "moving-average") {
      // price line + smoother SMA line
      const smaPath = linePts
        .map((p, i) => {
          const smoothY = i < 2 ? p[1] : (linePts[i-2][1] + linePts[i-1][1] + p[1]) / 3;
          return i === 0 ? `M${p[0]},${smoothY}` : `L${p[0]},${smoothY}`;
        })
        .join(" ");
      const gradId = `g-${type}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d455" />
              <stop offset="100%" stopColor="#06b6d400" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth={2} opacity={0.5} />
          <path d={smaPath} fill="none" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="4 2" />
        </g>
      );
    }

    if (type === "momentum") {
      // positive/negative bar chart
      const cols = 12;
      const cellW = w / cols;
      const mid = h / 2;
      return (
        <g>
          <line x1={0} x2={w} y1={mid} y2={mid} stroke="#475569" strokeWidth={0.5} strokeDasharray="3 2" />
          {Array.from({ length: cols }, (_, i) => {
            const val = (rand(i) - 0.5) * (h - 20);
            const positive = val > 0;
            return (
              <rect
                key={i}
                x={i * cellW + 2}
                y={positive ? mid - val : mid}
                width={cellW - 4}
                height={Math.abs(val)}
                rx={2}
                fill={positive ? "#22c55e" : "#ef4444"}
                opacity={0.8}
              />
            );
          })}
        </g>
      );
    }

    if (type === "cumulative-volume") {
      // rising step/area chart
      let cumY = h - 8;
      const step = (h - 24) / points;
      const cumPts = linePts.map((p, i) => {
        cumY -= rand(i) * step;
        return [p[0], Math.max(cumY, 8)];
      });
      const cumPath = cumPts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
      const cumArea = `${cumPath} L${w},${h} L0,${h} Z`;
      const gradId = `g-${type}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b55" />
              <stop offset="100%" stopColor="#f59e0b00" />
            </linearGradient>
          </defs>
          <path d={cumArea} fill={`url(#${gradId})`} />
          <path d={cumPath} fill="none" stroke="#f59e0b" strokeWidth={2.5} />
        </g>
      );
    }

    if (type === "day-range") {
      // horizontal range bar with markers
      const barY = h / 2;
      const barH = 12;
      const lx = 30, rx = w - 30;
      return (
        <g>
          {/* range bar background */}
          <rect x={lx} y={barY - barH/2} width={rx - lx} height={barH} rx={6} fill="#334155" opacity={0.5} />
          {/* filled portion */}
          <rect x={lx} y={barY - barH/2} width={(rx - lx) * 0.65} height={barH} rx={6} fill="#0ea5e9" opacity={0.7} />
          {/* Low label */}
          <text x={lx} y={barY - barH} fontSize={9} fill="#94a3b8" textAnchor="middle">Low</text>
          {/* High label */}
          <text x={rx} y={barY - barH} fontSize={9} fill="#94a3b8" textAnchor="middle">High</text>
          {/* LTP marker */}
          <circle cx={lx + (rx - lx) * 0.65} cy={barY} r={5} fill="#22c55e" stroke="#fff" strokeWidth={1.5} />
          <text x={lx + (rx - lx) * 0.65} y={barY + barH + 12} fontSize={9} fill="#22c55e" textAnchor="middle">LTP</text>
        </g>
      );
    }

    // Default: area + line
    const gradId = `g-${type}`;
    return (
      <g>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={`w-full h-full ${darkMode ? "" : ""}`}
    >
      {renderBody()}
    </svg>
  );
}

function WidgetToolbar({

  widgets = [],
  setWidgets,

  darkMode,
}) {

  // =========================================
  // STATE
  // =========================================
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // ESC to close
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    // lock scroll
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // =========================================
  // CHARTS GROUPED + FILTERED
  // =========================================
  const allCharts = useMemo(
    () => Object.values(chartRegistry).filter((c) => c.type !== "combined-chart"),
    []
  );

  const categories = useMemo(() => {
    const cats = new Set(["all"]);
    allCharts.forEach((c) => cats.add(c.category));
    return Array.from(cats);
  }, [allCharts]);

  const categoryCounts = useMemo(() => {
    const counts = { all: allCharts.length };
    allCharts.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, [allCharts]);

  const filteredCharts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCharts.filter((chart) => {
      const matchesCat =
        activeCategory === "all" || chart.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        chart.title.toLowerCase().includes(q) ||
        chart.category.toLowerCase().includes(q) ||
        (chart.description || "").toLowerCase().includes(q)
      );
    });
  }, [allCharts, activeCategory, search]);

  // =========================================
  // ADD WIDGET
  // =========================================

  const addWidget = (chart) => {

    const alreadyExists =
      widgets.some(
        (w) =>
          w.type === chart.type &&
          chart.defaultVisible
      );

    // avoid duplicate pinned charts
    if (alreadyExists) {
      return;
    }

    const newWidget = {

      id: Date.now(),

      type: chart.type,

      title: chart.title,

      mergeable:
        chart.mergeable,

      category:
        chart.category,

      source:
        chart.source,
    };

    setWidgets((prev) => [
      ...prev,
      newWidget,
    ]);

    setOpen(false);
  };

  return (
    <>
      {/* ===================================== */}
      {/* TOOLBAR */}
      {/* ===================================== */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2
              className={`text-xl font-semibold ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Analytics Workspace
            </h2>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                darkMode
                  ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {widgets.length} active
            </span>
          </div>
          <p
            className={`text-sm mt-1 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Drag, merge and analyze market intelligence
          </p>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setOpen(true)}
          className={`group relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 overflow-hidden ${
            darkMode
              ? "bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
              : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
          }`}
        >
          <span className="relative z-10 flex items-center gap-2">
            <span className="text-base leading-none">+</span>
            Add Analytics
          </span>
          {darkMode && (
            <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-cyan-500/0 via-cyan-500/20 to-cyan-500/0" />
          )}
        </motion.button>
      </div>

      {/* ===================================== */}
      {/* MODAL */}
      {/* ===================================== */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[999] flex items-center justify-center p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Analytics Explorer"
          >
            {/* BACKDROP */}
            <div
              onClick={() => setOpen(false)}
              className={`absolute inset-0 ${
                darkMode ? "bg-black/70" : "bg-slate-900/40"
              }`}
            />

            {/* MODAL CONTENT */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className={`relative z-10 w-full max-w-6xl max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden ${
                darkMode
                  ? "bg-[#071028] border-cyan-500/20 shadow-[0_0_60px_rgba(6,182,212,0.12)]"
                  : "bg-white border-slate-200 shadow-2xl"
              }`}
            >
              {/* Subtle glow accent */}
              {darkMode && (
                <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl" />
              )}
              {darkMode && (
                <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
              )}

              {/* HEADER */}
              <div
                className={`relative flex items-start justify-between px-6 py-5 border-b shrink-0 ${
                  darkMode ? "border-cyan-500/10" : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex w-8 h-8 rounded-xl items-center justify-center text-base ${
                        darkMode
                          ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                          : "bg-blue-50 text-blue-600 border border-blue-100"
                      }`}
                    >
                      ✦
                    </span>
                    <h2
                      className={`text-2xl font-bold ${
                        darkMode ? "text-white" : "text-slate-900"
                      }`}
                    >
                      Analytics Explorer
                    </h2>
                  </div>
                  <p
                    className={`text-sm mt-1.5 ${
                      darkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Browse and add market intelligence charts to your workspace
                  </p>
                </div>

                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    darkMode
                      ? "bg-slate-800/60 hover:bg-slate-700 text-slate-300 border border-cyan-500/10"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  }`}
                >
                  ✕
                </button>
              </div>

              {/* SEARCH + CATEGORY TABS */}
              <div
                className={`relative px-6 pt-5 pb-4 border-b space-y-4 shrink-0 ${
                  darkMode ? "border-cyan-500/10" : "border-slate-200"
                }`}
              >
                <div className="relative">
                  <span
                    className={`absolute left-4 top-1/2 -translate-y-1/2 text-sm ${
                      darkMode ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    ⌕
                  </span>
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search analytics by name, category or description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl outline-none border text-sm transition-all ${
                      darkMode
                        ? "bg-slate-900/70 border-cyan-500/10 text-white placeholder:text-slate-500 focus:border-cyan-500/40"
                        : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-400"
                    }`}
                  />
                </div>

                {/* CATEGORY TABS */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const meta = CATEGORY_META[cat] || { label: cat, icon: "•" };
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                          active
                            ? darkMode
                              ? "bg-cyan-500/15 text-cyan-200 border border-cyan-400/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                              : "bg-blue-600 text-white border border-blue-600 shadow"
                            : darkMode
                            ? "bg-slate-800/60 text-slate-400 border border-cyan-500/10 hover:bg-slate-800 hover:text-slate-200"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <span aria-hidden>{meta.icon}</span>
                        <span className="capitalize">{meta.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            active
                              ? darkMode
                                ? "bg-cyan-400/20 text-cyan-100"
                                : "bg-white/25 text-white"
                              : darkMode
                              ? "bg-slate-900/80 text-slate-500"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {categoryCounts[cat] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CHART GRID */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {filteredCharts.length === 0 ? (
                  <div
                    className={`text-center py-16 ${
                      darkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    <div
                      className={`mx-auto mb-4 w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${
                        darkMode ? "bg-slate-800/60 text-slate-500" : "bg-slate-100"
                      }`}
                    >
                      ⌕
                    </div>
                    <p className="text-sm">
                      No charts match{" "}
                      <strong>"{search}"</strong>
                      {activeCategory !== "all" && (
                        <>
                          {" "}in <strong>{activeCategory}</strong>
                        </>
                      )}
                      .
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredCharts.map((chart, idx) => {
                      const alreadyExists = widgets.some(
                        (w) => w.type === chart.type
                      );
                      return (
                        <motion.div
                          key={chart.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: Math.min(idx * 0.02, 0.2),
                            duration: 0.2,
                          }}
                          whileHover={{ y: -3 }}
                          className={`group rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col ${
                            darkMode
                              ? "bg-slate-900/50 border-cyan-500/10 hover:border-cyan-400/30 hover:shadow-[0_0_25px_rgba(6,182,212,0.12)]"
                              : "bg-slate-50 border-slate-200 hover:border-blue-300 hover:shadow-lg"
                          }`}
                        >
                          {/* PREVIEW */}
                          <div
                            className={`relative h-[120px] border-b overflow-hidden ${
                              darkMode
                                ? "bg-[#020817] border-cyan-500/10"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <ChartPreview type={chart.type} darkMode={darkMode} />
                            <div
                              className={`absolute top-2 right-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-medium backdrop-blur-sm ${
                                darkMode
                                  ? "bg-slate-900/80 text-slate-300 border border-cyan-500/10"
                                  : "bg-white/90 text-slate-600 border border-slate-200"
                              }`}
                            >
                              {chart.category}
                            </div>
                          </div>

                          {/* CONTENT */}
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3
                                className={`font-semibold ${
                                  darkMode ? "text-white" : "text-slate-900"
                                }`}
                              >
                                {chart.title}
                              </h3>
                              <span
                                className={`shrink-0 text-[10px] px-2 py-1 rounded-full font-medium ${
                                  chart.mergeable
                                    ? darkMode
                                      ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : darkMode
                                    ? "bg-slate-800 text-slate-400 border border-slate-700"
                                    : "bg-slate-100 text-slate-500 border border-slate-200"
                                }`}
                              >
                                {chart.mergeable ? "⛓ Mergeable" : "Standalone"}
                              </span>
                            </div>

                            <p
                              className={`text-sm mb-4 flex-1 ${
                                darkMode ? "text-slate-400" : "text-slate-500"
                              }`}
                            >
                              {chart.description}
                            </p>

                            <div className="flex items-center justify-between">
                              <span
                                className={`text-[10px] uppercase tracking-wider ${
                                  darkMode ? "text-slate-500" : "text-slate-400"
                                }`}
                              >
                                {chart.chartLibrary === "plotly"
                                  ? "Plotly"
                                  : "ECharts"}
                              </span>
                              <button
                                onClick={() => addWidget(chart)}
                                disabled={alreadyExists && chart.defaultVisible}
                                className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                                  alreadyExists && chart.defaultVisible
                                    ? darkMode
                                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                                    : darkMode
                                    ? "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/30"
                                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                }`}
                              >
                                {alreadyExists && chart.defaultVisible
                                  ? "Added"
                                  : "+ Add"}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* FOOTER - FUSION RULES */}
              <div
                className={`shrink-0 px-6 py-3 border-t text-xs flex items-center justify-between flex-wrap gap-3 ${
                  darkMode
                    ? "border-cyan-500/10 bg-slate-900/40 text-slate-400"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={
                      darkMode ? "text-cyan-300" : "text-blue-600"
                    }
                  >
                    ⛓
                  </span>
                  <span>
                    Fusion rules: <strong>Price + Volume</strong>,{" "}
                    <strong>Price + Alerts</strong>,{" "}
                    <strong> Volume + Alerts </strong>
                    <strong>Price + Moving Avg</strong> are valid · Pie /
                    Heatmap / Candlestick are standalone
                  </span>
                </div>
                <kbd
                  className={`text-[10px] px-2 py-0.5 rounded border font-mono ${
                    darkMode
                      ? "bg-slate-800 border-cyan-500/10 text-slate-400"
                      : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  ESC to close
                </kbd>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default WidgetToolbar;