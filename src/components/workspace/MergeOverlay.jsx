import React from "react";
import { motion } from "framer-motion";

function MergeOverlay({

  visible = false,

  darkMode,

  sourceChart = null,
  targetChart = null,

  canMerge = false,

  onDone,
}) {

  // =========================================
  // HIDE OVERLAY
  // =========================================

  if (!visible) {
    return null;
  }

  return (

    <motion.div

      initial={{
        opacity: 0,
        scale: 0.95,
      }}

      animate={{
        opacity: 1,
        scale: 1,
      }}

      exit={{
        opacity: 0,
        scale: 0.95,
      }}

      transition={{
        duration: 0.2,
      }}

      className="
        fixed
        inset-0
        z-[999]
        flex
        items-center
        justify-center
        backdrop-blur-md
      "
    >

      {/* BACKDROP */}

      <div
        className={`
          absolute
          inset-0

          ${
            darkMode
              ? "bg-black/60"
              : "bg-slate-900/30"
          }
        `}
      />

      {/* MERGE BOX */}

      <motion.div

        onClick={(e) => e.stopPropagation()}

        initial={{
          y: 20,
        }}

        animate={{
          y: 0,
        }}

        className={`
          relative
          w-[500px]
          rounded-3xl
          border
          p-8
          overflow-hidden

          ${
            darkMode
              ? `
                bg-[#071028]
                border-cyan-500/20
                shadow-[0_0_50px_rgba(0,255,255,0.08)]
              `
              : `
                bg-white
                border-slate-200
                shadow-2xl
              `
          }
        `}
      >

        {/* GLOW */}

        <div
          className="
            absolute
            inset-0
            bg-cyan-500/5
            blur-3xl
            pointer-events-none
          "
        />

        {/* HEADER */}

        <div className="relative z-10 text-center">

          <div
            className={`
              mx-auto
              mb-5
              w-16
              h-16
              rounded-full
              flex
              items-center
              justify-center
              text-3xl

              ${
                canMerge
                  ? `
                    bg-cyan-500/10
                    text-cyan-400
                  `
                  : `
                    bg-red-500/10
                    text-red-400
                  `
              }
            `}
          >
            {canMerge ? "⛓️" : "✖"}
          </div>

          <h2
            className={`
              text-2xl
              font-bold

              ${
                darkMode
                  ? "text-white"
                  : "text-slate-900"
              }
            `}
          >
            {canMerge
              ? "Merge Analytics"
              : "Cannot Merge"}
          </h2>

          <p
            className={`
              mt-2
              text-sm

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }
            `}
          >
            {canMerge
              ? "Drop chart to create combined analytics"
              : "These charts are incompatible"}
          </p>

        </div>

        {/* CHART PREVIEW */}

        <div className="relative z-10 mt-8">

          <div className="flex items-center justify-center gap-4">

            {/* SOURCE */}

            <div
              className={`
                flex-1
                rounded-2xl
                border
                p-5
                text-center

                ${
                  darkMode
                    ? `
                      bg-slate-900
                      border-cyan-500/10
                    `
                    : `
                      bg-slate-50
                      border-slate-200
                    `
                }
              `}
            >

              <p
                className={`
                  text-xs
                  mb-2
                  uppercase
                  tracking-wider

                  ${
                    darkMode
                      ? "text-slate-500"
                      : "text-slate-400"
                  }
                `}
              >
                Source Chart
              </p>

              <h3
                className={`
                  font-semibold

                  ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }
                `}
              >
                {sourceChart?.title ||
                  "Chart A"}
              </h3>

            </div>

            {/* CONNECTOR */}

            <div
              className={`
                text-2xl
                font-bold

                ${
                  canMerge
                    ? "text-cyan-400"
                    : "text-red-400"
                }
              `}
            >
              +
            </div>

            {/* TARGET */}

            <div
              className={`
                flex-1
                rounded-2xl
                border
                p-5
                text-center

                ${
                  darkMode
                    ? `
                      bg-slate-900
                      border-cyan-500/10
                    `
                    : `
                      bg-slate-50
                      border-slate-200
                    `
                }
              `}
            >

              <p
                className={`
                  text-xs
                  mb-2
                  uppercase
                  tracking-wider

                  ${
                    darkMode
                      ? "text-slate-500"
                      : "text-slate-400"
                  }
                `}
              >
                Target Chart
              </p>

              <h3
                className={`
                  font-semibold

                  ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }
                `}
              >
                {targetChart?.title ||
                  "Chart B"}
              </h3>

            </div>

          </div>

        </div>

        {/* MERGE RULES */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 mt-8 rounded-2xl border p-5 ${
            darkMode
              ? "bg-slate-900/70 border-cyan-500/10"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <h3
            className={`text-sm font-semibold mb-3 ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Fusion Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p
                className={`font-semibold mb-2 ${
                  darkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                ✓ Valid combinations
              </p>
              <ul
                className={`space-y-1.5 ${
                  darkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <li>• Price + Volume</li>
                <li>• Price + Alerts</li>
                <li>• Price + Volume + Spike</li>
                <li>• Volume + Alerts</li>
                <li>• Price + Moving Average</li>
              </ul>
            </div>
            <div>
              <p
                className={`font-semibold mb-2 ${
                  darkMode ? "text-red-300" : "text-red-700"
                }`}
              >
                ✗ Not allowed
              </p>
              <ul
                className={`space-y-1.5 ${
                  darkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <li>• Pie + Scatter</li>
                <li>• Pie + Heatmap</li>
                <li>• Pie + Candlestick</li>
                <li>• Any standalone chart</li>
              </ul>
            </div>
          </div>
        </div>

        {/* DONE BUTTON */}
        <div className="relative z-10 mt-6 flex justify-end">
          <button
            onClick={() => {
              if (typeof onDone === "function") {
                onDone();
              }
            }}
            className={`
              px-6
              py-2.5
              rounded-xl
              text-sm
              font-semibold
              transition-all
              duration-300

              ${
                canMerge
                  ? darkMode
                    ? "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30"
                    : "bg-cyan-600 hover:bg-cyan-700 text-white border border-cyan-600"
                  : darkMode
                    ? "bg-slate-700/50 hover:bg-slate-700 text-slate-200 border border-slate-600"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-800 border border-slate-300"
              }
            `}
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default MergeOverlay;