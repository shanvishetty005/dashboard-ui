import React, { useState } from "react";

// A small "ⓘ" icon rendered in the top-right of a chart.
// On hover it shows a tooltip with the chart's insight text.
function ChartInsightBadge({ insight, darkMode }) {
  const [show, setShow] = useState(false);

  if (!insight) return null;

  return (
    <div
      className="absolute top-3 right-3 z-20"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <div
        className={`w-6 h-6 flex items-center justify-center rounded-full cursor-help text-xs font-bold transition-colors select-none ${
          darkMode
            ? "bg-slate-800/80 text-cyan-300 border border-cyan-500/20 hover:bg-slate-700/90 hover:border-cyan-400/40"
            : "bg-white/90 text-blue-600 border border-blue-200 hover:bg-blue-50 hover:border-blue-400"
        }`}
        title={insight}
      >
        i
      </div>

      {show && (
        <div
          className={`absolute top-8 right-0 w-64 px-3 py-2.5 rounded-xl text-xs leading-relaxed shadow-xl pointer-events-none ${
            darkMode
              ? "bg-slate-900/95 text-cyan-100 border border-cyan-500/20 backdrop-blur-sm"
              : "bg-white text-slate-700 border border-slate-200 shadow-lg"
          }`}
        >
          <div className="flex items-start gap-2">
            <span className="shrink-0 mt-0.5 text-amber-400">💡</span>
            <span>{insight}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChartInsightBadge;
