import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Responsive } from "react-grid-layout";
import { AnimatePresence, motion } from "framer-motion";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import LineChart from "./echarts/LineChart";
import AreaChart from "./echarts/AreaChart";
import BarChart from "./echarts/BarChart";
import ScatterChart from "./echarts/ScatterChart";
import PieChart from "./echarts/PieChart";
import CombinedChart from "./echarts/CombinedChart";
import CandlestickChart from "./echarts/CandlestickChart";
import HeatmapChart from "./echarts/HeatmapChart";
import AlertTimelineChart from "./echarts/AlertTimelineChart";
import SpikeDropChart from "./echarts/SpikeDropChart";
import MovingAverageChart from "./echarts/MovingAverageChart";
import MomentumChart from "./echarts/MomentumChart";
import CumulativeVolumeChart from "./echarts/CumulativeVolumeChart";
import DayRangeChart from "./echarts/DayRangeChart";
import WidgetToolbar from "./WidgetToolbar";
import MergeOverlay from "./MergeOverlay";
import { chartRegistry } from "./chartRegistry";
import { canMergeCharts, fuseCharts } from "./fusionEngine";
import ChartInsightBadge from "./ChartInsightBadge";

// Self-contained container-width hook (replaces WidthProvider HOC removed in rgl v2)
function useMeasuredWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const el = ref.current;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return [ref, width];
}

function ChartWorkspace({
  widgets,
  setWidgets,

  priceData = [],
  volumeData = [],
  tradeDistribution = [],
  alerts = [],
  stockSummary = {},

  darkMode,
}) {
  // =========================================
  // MERGE OVERLAY STATE
  // =========================================
  const [mergeState, setMergeState] = useState({
    visible: false,
    source: null,
    target: null,
    canMerge: false,
  });

  // For pick-to-merge interaction
  const [pendingMerge, setPendingMerge] = useState(null);

  // Measure container width (replaces deprecated WidthProvider HOC)
  const [containerRef, containerWidth] = useMeasuredWidth();

  // =========================================
  // REMOVE WIDGET
  // =========================================

  const removeWidget = (id) => {

    setWidgets((prev) =>
      prev.filter((w) => w.id !== id)
    );
  };

  // =========================================
  // MERGE FLOW (uses fusionEngine)
  // =========================================

  // Resolve a widget's registry entry (falls back to widget itself)
  const resolveRegistry = (widget) => {
    if (!widget) return null;
    return chartRegistry[widget.type] || {
      id: widget.id,
      type: widget.type,
      title: widget.title || widget.type,
      mergeable: widget.mergeable,
      category: widget.category,
    };
  };

  // Begin merge: user clicks merge on widget A -> waits to pick B
  const startMerge = (widget) => {
    const regA = resolveRegistry(widget);
    if (!regA?.mergeable) {
      // not mergeable - show invalid overlay briefly
      setMergeState({
        visible: true,
        source: regA,
        target: null,
        canMerge: false,
      });
      return;
    }
    setPendingMerge(widget);
  };

  const cancelPending = () => setPendingMerge(null);

  // Complete merge with target B
  const completeMerge = (targetWidget) => {
    if (!pendingMerge) return;
    if (targetWidget.id === pendingMerge.id) {
      setPendingMerge(null);
      return;
    }

    const regA = resolveRegistry(pendingMerge);
    const regB = resolveRegistry(targetWidget);
    const valid = canMergeCharts(regA, regB);

    setMergeState({
      visible: true,
      source: regA,
      target: regB,
      canMerge: valid,
    });

    if (!valid) {
      setPendingMerge(null);
      return;
    }

    const fused = fuseCharts({
      chartA: regA,
      chartB: regB,
      priceData,
      volumeData,
    });

    if (fused) {
      setWidgets((prev) => [
        ...prev.filter(
          (w) => w.id !== pendingMerge.id && w.id !== targetWidget.id
        ),
        fused,
      ]);
    }

    setPendingMerge(null);
    // Overlay stays open until the user clicks "Done"
  };

  const dismissMergeOverlay = () =>
    setMergeState((s) => ({ ...s, visible: false }));

  // =========================================
  // CHART RENDERER
  // =========================================

  const renderChart = (widget) => {
    switch (widget.type) {
      case "price-line":
        return <LineChart data={priceData} darkMode={darkMode} />;
      case "price-area":
        return (
          <AreaChart
            data={priceData}
            darkMode={darkMode}
            valueKey="price"
            accent="cyan"
          />
        );
      case "price-scatter":
        return <ScatterChart data={priceData} darkMode={darkMode} />;
      case "volume-bar":
        return <BarChart data={volumeData} darkMode={darkMode} />;
      case "volume-area":
        return (
          <AreaChart
            data={volumeData}
            darkMode={darkMode}
            valueKey="volume"
            accent="amber"
          />
        );
      case "pie":
        return <PieChart data={tradeDistribution} darkMode={darkMode} />;
      case "combined-chart":
        return (
          <CombinedChart
            priceData={priceData}
            volumeData={volumeData}
            darkMode={darkMode}
          />
        );

      case "alert-timeline":
        return (
          <AlertTimelineChart
            priceData={priceData}
            alerts={alerts}
            darkMode={darkMode}
          />
        );

      case "spike-drop":
        return (
          <SpikeDropChart alerts={alerts} darkMode={darkMode} />
        );

      case "moving-average":
        return (
          <MovingAverageChart priceData={priceData} darkMode={darkMode} />
        );

      case "momentum":
        return (
          <MomentumChart priceData={priceData} darkMode={darkMode} />
        );

      case "cumulative-volume":
        return (
          <CumulativeVolumeChart volumeData={volumeData} darkMode={darkMode} />
        );

      case "day-range":
        return (
          <DayRangeChart stockSummary={stockSummary} darkMode={darkMode} />
        );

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
      default:
        return (
          <div
            className={`h-full flex items-center justify-center ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Unsupported Chart
          </div>
        );
    }
  };

  // =========================================
  // RESPONSIVE GRID LAYOUTS
  // =========================================

  const layouts = useMemo(() => {
    const buildLayout = (cols, w) =>
      widgets.map((widget, index) => ({
        i: widget.id.toString(),
        x: (index * w) % cols,
        y: Infinity,
        w,
        h: 11,
        minW: Math.max(3, Math.floor(w / 2)),
        minH: 7,
      }));

    return {
      lg: buildLayout(12, 6),
      md: buildLayout(10, 5),
      sm: buildLayout(6, 6),
      xs: buildLayout(4, 4),
      xxs: buildLayout(2, 2),
    };
  }, [widgets]);

  return (
    <div className="mt-2">
      {/* INTEGRATED TOOLBAR (categorized "Add Analytics") */}
      <WidgetToolbar
        widgets={widgets}
        setWidgets={setWidgets}
        darkMode={darkMode}
      />

      {/* PENDING MERGE BANNER */}
      <AnimatePresence>
        {pendingMerge && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
              darkMode
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-200"
                : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
              </span>
              <span className="text-sm font-medium">
                Select a target chart to merge with{" "}
                <strong>{pendingMerge.title || pendingMerge.type}</strong>
              </span>
            </div>
            <button
              onClick={cancelPending}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                darkMode
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-200"
                  : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              Cancel
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EMPTY STATE */}
      {widgets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl border-2 border-dashed p-12 text-center ${
            darkMode
              ? "bg-[#071028]/40 border-cyan-500/20 text-slate-400"
              : "bg-white border-slate-300 text-slate-500"
          }`}
        >
          <div
            className={`mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${
              darkMode
                ? "bg-cyan-500/10 text-cyan-300"
                : "bg-blue-50 text-blue-600"
            }`}
          >
            ◧
          </div>
          <h3
            className={`text-lg font-semibold ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Build your analytics workspace
          </h3>
          <p className="text-sm mt-2 max-w-md mx-auto">
            Add widgets from the Analytics Explorer above. Drag to rearrange,
            resize from any corner, and merge compatible charts for fused
            market insight.
          </p>
        </motion.div>
      ) : (
        <div ref={containerRef} className="w-full">
        <Responsive
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={30}
          margin={[16, 16]}
          containerPadding={[0, 0]}
          draggableHandle=".drag-handle"
          isResizable={true}
          isDraggable={true}
          compactType="vertical"
          useCSSTransforms={true}
          resizeHandles={["se"]}
          width={containerWidth || 1200}
        >
          {widgets.map((widget) => {
            const reg = resolveRegistry(widget);
            const isPending = pendingMerge?.id === widget.id;
            const isMergeTarget =
              pendingMerge &&
              !isPending &&
              canMergeCharts(
                resolveRegistry(pendingMerge),
                reg
              );

            return (
              <div
                key={widget.id.toString()}
                className={`group rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 ${
                  darkMode
                    ? "bg-[#071028] border-cyan-500/10 shadow-[0_0_0_1px_rgba(6,182,212,0.04)]"
                    : "bg-white border-slate-200 shadow-sm"
                } ${
                  isPending
                    ? darkMode
                      ? "ring-2 ring-cyan-400/60"
                      : "ring-2 ring-blue-400"
                    : ""
                } ${
                  isMergeTarget
                    ? darkMode
                      ? "ring-2 ring-emerald-400/60 hover:ring-emerald-300"
                      : "ring-2 ring-emerald-400"
                    : ""
                } ${
                  pendingMerge && !isPending && !isMergeTarget ? "opacity-60" : ""
                }`}
              >
                {/* HEADER */}
                <div
                  className={`flex items-center justify-between px-4 py-2.5 border-b shrink-0 ${
                    darkMode ? "border-cyan-500/10" : "border-slate-200"
                  }`}
                >
                  <div
                    className="drag-handle cursor-grab active:cursor-grabbing flex items-center gap-2.5 flex-1 min-w-0 select-none"
                    title="Drag to rearrange"
                  >
                    <div className="flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                      <div className={`w-1 h-1 rounded-full ${darkMode ? "bg-cyan-400" : "bg-blue-500"}`} />
                      <div className={`w-1 h-1 rounded-full ${darkMode ? "bg-cyan-400" : "bg-blue-500"}`} />
                      <div className={`w-1 h-1 rounded-full ${darkMode ? "bg-cyan-400" : "bg-blue-500"}`} />
                    </div>
                    <h2
                      className={`text-sm font-semibold truncate ${
                        darkMode ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {widget.title || reg?.title || widget.type}
                    </h2>
                    {reg?.category && (
                      <span
                        className={`hidden sm:inline-block text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                          darkMode
                            ? "bg-slate-800 text-slate-400"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {reg.category}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {pendingMerge && !isPending ? (
                      <button
                        onClick={() => completeMerge(widget)}
                        disabled={!isMergeTarget}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          isMergeTarget
                            ? darkMode
                              ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/30"
                              : "bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                            : darkMode
                            ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        {isMergeTarget ? "Merge here" : "Incompatible"}
                      </button>
                    ) : reg?.mergeable ? (
                      <button
                        onClick={() => startMerge(widget)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                          darkMode
                            ? "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300"
                            : "bg-blue-100 hover:bg-blue-200 text-blue-700"
                        }`}
                        title="Merge with another mergeable chart"
                      >
                        ⛓ Merge
                      </button>
                    ) : null}

                    <button
                      onClick={() => removeWidget(widget.id)}
                      className={`px-2 py-1 rounded-lg text-xs transition-all ${
                        darkMode
                          ? "bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-300"
                          : "bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-600"
                      }`}
                      title="Remove widget"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* CHART BODY */}
                <div className="relative flex-1 min-h-0 p-2 overflow-y-auto overflow-x-hidden">
                  <ChartInsightBadge insight={reg?.insight} darkMode={darkMode} />
                  {renderChart(widget)}
                </div>
              </div>
            );
          })}
        </Responsive>
        </div>
      )}

      {/* MERGE OVERLAY (validation feedback) */}
      <AnimatePresence>
        {mergeState.visible && (
          <MergeOverlay
            visible={mergeState.visible}
            darkMode={darkMode}
            sourceChart={mergeState.source}
            targetChart={mergeState.target}
            canMerge={mergeState.canMerge}
            onDone={dismissMergeOverlay}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChartWorkspace;