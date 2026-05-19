import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  getTotalAlerts,
  getAlertsToday,
  getLatestAlerts,
  getAlertTypeCount,
  getSymbols,
  getVolumeSpikeAlerts
  
} from "../utils/api.js";

function Alert({
  darkMode,
  setDarkMode,
}) {

  const [alerts, setAlerts] = useState([]);

  const [allSymbols, setAllSymbols] =
  useState([]);

  // KPI STATES
  const [totalAlerts, setTotalAlerts] =
    useState(0);

  const [alertsToday, setAlertsToday] =
    useState(0);

  const [spikeCount, setSpikeCount] =
    useState(0);

  const [dropCount, setDropCount] =
    useState(0);

  const [pumpCount, setPumpCount] =
    useState(0);

  const [volumeSpikeCount, setVolumeSpikeCount] =
  useState(0);

  // FILTER STATES
  const [selectedSymbol, setSelectedSymbol] =
    useState("DEFAULT");

  const [selectedFilter, setSelectedFilter] =
    useState("ALL");

  // CONFIG STATES
  const [config, setConfig] = useState({

    spikeThreshold: 50,

    dropThreshold: 10,

    pumpThreshold: 35,

    dumpThreshold: 15,

    volumeThreshold: 10000000,

    spikeEnabled: true,

    dropEnabled: true,

    pumpEnabled: true,

    dumpEnabled: true,

    volumeEnabled: true,
  });

  // =========================================
  // FETCH ALERTS
  // =========================================
// =========================================
// FETCH ALERTS
// =========================================

const fetchAlerts = async () => {

  try {

    const [
      totalRes,
      todayRes,
      alertsRes,
      typeCountRes,
      volumeSpikeRes
    ] = await Promise.all([

      getTotalAlerts(),

      getAlertsToday(),

      getLatestAlerts(
        selectedFilter === "ALL"
          ? ""
          : selectedFilter
      ),

      getAlertTypeCount(),

      getVolumeSpikeAlerts()
    ]);

    // =====================================
    // NORMALIZE ALERT DATA
    // =====================================

    const rawAlerts =
      alertsRes?.data ??
      alertsRes ??
      [];





    const alertData = rawAlerts.map(
      (alert) => {

        const type =
          (
            alert.errorType ||
            alert.alert_type ||
            ""
          ).toUpperCase();

        let normalizedType =
          "SPIKE";

        // VOLUME SPIKE
        if (
          type.includes("VOLUME_SPIKE")
        ) {

          normalizedType =
            "VOLUME_SPIKE";
        }

        // SPIKE
        else if (
          type.includes("SPIKE")
        ) {

          normalizedType =
            "SPIKE";
        }

        // DROP
        else if (
          type.includes("DROP")
        ) {

          normalizedType =
            "DROP";
        }

        // PUMP / DUMP
        else if (
          type.includes("PUMP") ||
          type.includes("DUMP")
        ) {

          normalizedType =
            "PUMP_DUMP";
        }

        return {

          ...alert,

          alert_type:
            normalizedType,
        };
      }
    );

    // =====================================
    // APPLY ENABLE / DISABLE FILTERS
    // =====================================

    const filteredAlerts =
      alertData.filter((alert) => {

        // SPIKE
        if (
          alert.alert_type === "SPIKE"
        ) {

          return config.spikeEnabled;
        }

        // VOLUME SPIKE
        if (
          alert.alert_type ===
          "VOLUME_SPIKE"
        ) {

          return config.volumeEnabled;
        
        }

        // DROP
        if (
          alert.alert_type === "DROP"
        ) {

          return config.dropEnabled;
        }

        // PUMP/DUMP
        if (
          alert.alert_type ===
          "PUMP_DUMP"
        ) {

          return (
            config.pumpEnabled ||
            config.dumpEnabled
          );
        }

        return true;
      });

    setAlerts(filteredAlerts);

    // =====================================
    // KPI COUNTS
    // =====================================

    setTotalAlerts(
      totalRes?.totalAlerts || 0
    );

   setAlertsToday(
  todayRes?.alertsToday ||
  rawAlerts.length ||
  0
);
    // =====================================
    // ALERT TYPE COUNTS
    // =====================================

    const volumeSpikeObj =
      typeCountRes.find(
        (a) =>
          a.errorType ===
          "VOLUME_SPIKE"
      );

    const spikeObj =
      typeCountRes.find(
        (a) =>
          a.errorType ===
          "SPIKE"
      );

    const dropObj =
      typeCountRes.find(
        (a) =>
          a.errorType ===
          "DROP"
      );

    const pumpDumpObj =
      typeCountRes.find(
        (a) =>
          a.errorType ===
          "PUMP_DUMP"
      );

    // =====================================
    // FINAL COUNTS
    // =====================================

    const totalSpike =
      (volumeSpikeObj?.count || 0) +
      (spikeObj?.count || 0);

    const totalDrop =
      dropObj?.count || 0;

    const totalPumpDump =
      pumpDumpObj?.count || 0;

    setSpikeCount(totalSpike);

    setDropCount(totalDrop);

    setPumpCount(totalPumpDump);

    setVolumeSpikeCount(
      volumeSpikeRes?.volumeSpikeAlerts || 0
    );

  } catch (err) {

    console.error(
      "Error fetching alerts",
      err
    );
  }
};











// =========================================
// LOAD CONFIG EFFECT
// =========================================

useEffect(() => {

  loadConfig();

}, []);

useEffect(() => {

  const loadSymbols = async () => {

    try {

      const data = await getSymbols();

      console.log("ALL SYMBOLS:", data);

      if (Array.isArray(data)) {

        const parsedSymbols = data.map(
          (item) => item.symbol || item
        );

        setAllSymbols(parsedSymbols);
      }

    } catch (err) {

      console.error(
        "SYMBOL FETCH ERROR:",
        err
      );
    }
  };

  loadSymbols();

}, []);



// =========================================
// FETCH ALERTS EFFECT
// =========================================

useEffect(() => {

  fetchAlerts();

  const interval = setInterval(() => {

    fetchAlerts();

  }, 5000);

  return () => {

    clearInterval(interval);

  };

}, [
  config.spikeEnabled,
  config.dropEnabled,
  config.pumpEnabled,
  config.dumpEnabled,
  config.volumeEnabled,
  config.volumeThreshold
]);

  // =========================================
  // CONFIG CHANGE
  // =========================================

  const handleConfigChange = (
    key,
    value
  ) => {

    setConfig((prev) => ({
      ...prev,
      [key]: value
    }));
  };

 const saveConfig = async () => {

  try {

    const res = await fetch(
      "http://192.168.29.251:8080/updateConfig",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({

          spikeThreshold:
            Number(config.spikeThreshold),

          dropThreshold:
            Number(config.dropThreshold),

          pumpThreshold:
            Number(config.pumpThreshold),

          dumpThreshold:
            Number(config.dumpThreshold),


          volumeThreshold:
  Number(config.volumeThreshold),

          spikeEnabled:
            config.spikeEnabled,

          dropEnabled:
            config.dropEnabled,

          pumpEnabled:
            config.pumpEnabled,

          dumpEnabled:
            config.dumpEnabled,


          volumeEnabled:
  config.volumeEnabled,

        }),
      }
    );

    const text =
      await res.text();

    console.log(
      "CONFIG SAVE RESPONSE:",
      text
    );

    alert(
      "Configuration Saved Successfully"
    );

    // Reload config from backend to stay in sync
    await loadConfig();

  } catch (err) {

    console.error(
      "CONFIG SAVE ERROR:",
      err
    );

    alert(
      "Failed to save config"
    );
  }
};





// =========================================
// LOAD CONFIG
// =========================================

const loadConfig = async () => {

  try {

    const res = await fetch(
      "http://192.168.29.251:8080/config"
    );

    const data = await res.json();

    console.log("LOADED CONFIG:", data);

    setConfig({

      spikeThreshold:
        data.spikeThreshold ?? 50,

      dropThreshold:
        data.dropThreshold ?? 10,

      pumpThreshold:
        data.pumpThreshold ?? 35,

      dumpThreshold:
        data.dumpThreshold ?? 15,


      volumeThreshold:
  data.volumeThreshold ?? 10000000,

volumeEnabled:
  data.volumeEnabled ?? true,


      spikeEnabled:
        data.spikeEnabled ?? true,

      dropEnabled:
        data.dropEnabled ?? true,

      pumpEnabled:
        data.pumpEnabled ?? true,

      dumpEnabled:
        data.dumpEnabled ?? true,
    });

  } catch (err) {

    console.error(
      "LOAD CONFIG ERROR:",
      err
    );
  }
};
  // =========================================
  // FILTER ALERTS
  // =========================================

  let filteredAlerts =
    selectedSymbol === "DEFAULT"
      ? alerts
      : alerts.filter(
          (alert) =>
            alert.symbol === selectedSymbol
        );

  if (selectedFilter !== "ALL") {

    filteredAlerts =
      filteredAlerts.filter(
        (alert) =>
          alert.alert_type === selectedFilter
      );
  }

  // =========================================
  // ALERT LABEL
  // =========================================

const getAlertLabel = (type) => {

  if (type === "SPIKE") {
    return "SPIKE";
  }

  if (type === "VOLUME_SPIKE") {
    return "VOLUME SPIKE";
  }

  if (type === "DROP") {
    return "DROP";
  }

  if (type === "PUMP_DUMP") {
    return "PUMP/DUMP";
  }

  return "UNKNOWN";
};

  // =========================================
  // BADGE COLORS
  // =========================================
const getBadge = (type) => {

  if (
  type === "SPIKE" ||
  type === "VOLUME_SPIKE" ||
  type === "PUMP_DUMP"
) {

    return `
      bg-green-500/20
      text-green-400
      border
      border-green-500/30
    `;
  }

  if (
    type === "DROP"
  ) {

    return `
      bg-red-500/20
      text-red-400
      border
      border-red-500/30
    `;
  }

  return `
    bg-gray-500/20
    text-gray-300
  `;
};
  // =========================================
  // LEFT BORDER COLORS
  // =========================================

 const getLeftColor = (type) => {

  if (
    type === "SPIKE" ||
    type === "VOLUME_SPIKE" ||
    type === "PUMP_DUMP"
  ) {
    return "bg-green-500";
  }

  if (
    type === "DROP"
  ) {
    return "bg-red-500";
  }

  return "bg-gray-500";
};
  // =========================================
  // FORMAT TIME
  // =========================================

  const formatTime = (ts) => {

    if (!ts) return "";

    return new Date(ts)
      .toLocaleTimeString([], {

        hour: "2-digit",

        minute: "2-digit",
      });
  };

  // =========================================
  // KPI CARD
  // =========================================

  const KPI = ({
    title,
    value,
    color,
    glow,
    filter
  }) => {

    const isActive = selectedFilter === filter;

    return (
      <motion.div
        whileHover={{ y: -4, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 240, damping: 20 }}
        onClick={() => setSelectedFilter(filter)}
        className={`
          group
          relative
          overflow-hidden
          rounded-3xl
          backdrop-blur-xl
          p-5
          shadow-xl
          min-h-[140px]
          cursor-pointer
          transition-colors
          duration-300

          ${
            darkMode
              ? "border border-white/10 bg-gradient-to-br from-[#0f172a] via-[#071028] to-[#020817] hover:border-white/20"
              : "border border-slate-200 bg-white hover:border-slate-300"
          }

          ${
            isActive
              ? darkMode
                ? "ring-2 ring-cyan-500/40"
                : "ring-2 ring-cyan-500/30"
              : ""
          }
        `}
      >
        {/* radial glow */}
        <div
          className={`
            pointer-events-none
            absolute
            -top-20
            -right-20
            w-48
            h-48
            rounded-full
            opacity-30
            blur-3xl
            bg-gradient-to-br
            ${glow}
          `}
        />

        <div className="relative z-10">
          <p
            className={`
              text-[11px]
              uppercase
              tracking-[0.12em]
              font-medium

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }
            `}
          >
            {title}
          </p>

          <h2
            className={`
              mt-3
              text-3xl
              font-bold
              tracking-tight
              ${color}
            `}
          >
            {value}
          </h2>
        </div>

        {/* bottom accent */}
        <div
          className={`
            absolute
            bottom-0
            left-0
            h-[2px]
            w-full
            bg-gradient-to-r
            ${glow}
          `}
        />
      </motion.div>
    );
  };

  return (

<div
  className={`
    p-6
    transition-all
    duration-300

    ${
      darkMode
        ? "text-white"
        : "text-slate-900"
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
      Surveillance Alerts Dashboard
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
      Real-time anomaly monitoring system
    </p>

  </div>

  {/* RIGHT */}
  <div className="flex gap-3 items-center flex-wrap">

    {/* LIVE */}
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
      <span className="inline-flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        LIVE
      </span>
    </div>

    {/* THEME */}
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
            `
            : `
              bg-white
              text-slate-900
              border-slate-300
            `
        }
      `}                 //☀️ Light" : "🌙 Dark
    >
      {darkMode ? "☀️ Light" : " 🌙 Dark"}
    </button>

  </div>

</div>

      {/* KPI CARDS */}
      <div
  className="
    grid
    grid-cols-1
    sm:grid-cols-2
    lg:grid-cols-3
    xl:grid-cols-6
    gap-4
    mb-6
  "
>

        <KPI
          title="Total Alerts"
          value={totalAlerts}
          color="text-cyan-400"
          glow="from-cyan-500/30 to-blue-500/5"
          filter="ALL"
        />

        <KPI
          title="Alerts Today"
          value={alertsToday}
          color="text-sky-400"
          glow="from-sky-500/30 to-cyan-500/5"
          filter="ALL"
        />

        <KPI
          title="Spike Alerts"
          value={spikeCount}
          color="text-emerald-400"
          glow="from-emerald-500/30 to-green-500/5"
          filter="SPIKE"
        />

        <KPI
          title="Drop Alerts"
          value={dropCount}
          color="text-rose-400"
          glow="from-rose-500/30 to-red-500/5"
          filter="DROP"
        />

        <KPI
          title="Pump / Dump Alerts"
          value={pumpCount}
          color="text-amber-400"
          glow="from-amber-500/30 to-orange-500/5"
          filter="PUMP_DUMP"
        />

        <KPI
  title="Volume Spike Alerts"
  value={volumeSpikeCount}
  color="text-violet-400"
  glow="from-violet-500/30 to-fuchsia-500/5"
  filter="VOLUME_SPIKE"
/>



      </div>

      {/* CONFIG PANEL */}
      <div
        className={`
          relative
          overflow-hidden
          rounded-3xl
          p-6
          border
          mb-6
          shadow-xl
          backdrop-blur-xl
          transition-colors
          duration-300

          ${
            darkMode
              ? "border-white/10 bg-gradient-to-br from-[#0f172a] via-[#071028] to-[#020817]"
              : "border-slate-200 bg-white"
          }
        `}
      >
        {/* radial glow */}
        <div
          className={`
            pointer-events-none
            absolute
            -top-24
            -right-24
            w-72
            h-72
            rounded-full
            opacity-25
            blur-3xl
            bg-gradient-to-br
            from-cyan-500/30
            to-blue-500/5
          `}
        />

        <div className="relative z-10 flex justify-between items-center mb-6 flex-wrap gap-4">

          <div>

            <h2 className="text-xl font-semibold tracking-tight">
              Alert Configuration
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
              Configure surveillance thresholds
            </p>

          </div>

          <button
            onClick={saveConfig}

            className={`
              px-5
              py-2
              rounded-lg
              font-medium
              text-sm
              transition-all
              duration-300
              flex
              items-center
              gap-2

              ${
                darkMode
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }
            `}
          >
            Save Configuration
          </button>
        </div>

        {/* GRID */}
        <div className="relative z-10 grid md:grid-cols-2 gap-5">

          {/* SPIKE */}
          <div
  className={`
    p-5
    rounded-2xl
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-slate-50
          border-slate-200
        `
    }
  `}
>

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Spike Threshold
              </h3>

              <span className="text-green-400">
                {config.spikeThreshold}
              </span>
            </div>

<input
  type="number"

  min="0"

 value={config.spikeThreshold}

onChange={(e) =>
  handleConfigChange(
    "spikeThreshold",
    e.target.value
  )
}

  placeholder="Enter Spike Threshold"

  className={`
    w-full
    px-4
    py-3
    rounded-xl
    border
    outline-none
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#020817]
          border-cyan-500/10
          text-white
          placeholder:text-slate-500
        `
        : `
          bg-white
          border-slate-300
          text-slate-900
        `
    }
  `}
/>

            <div className="flex items-center gap-3 mt-4">

              <input
                type="checkbox"
                checked={config.spikeEnabled}
                onChange={(e) =>
                  handleConfigChange(
                    "spikeEnabled",
                    e.target.checked
                  )
                }
                className="w-4 h-4 rounded accent-green-500 cursor-pointer"
              />

              <span className="text-sm">
                Enable Spike Detection
              </span>
            </div>
          </div>

          {/* DROP */}
<div
  className={`
    p-5
    rounded-2xl
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-slate-50
          border-slate-200
        `
    }
  `}
>
            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Drop Threshold
              </h3>

              <span className="text-red-400">
                {config.dropThreshold}
              </span>
            </div>

            <input
  type="number"

  min="0"

 value={config.dropThreshold}

onChange={(e) =>
  handleConfigChange(
    "dropThreshold",
    e.target.value
  )
}
  placeholder="Enter Drop Threshold"

  className={`
    w-full
    px-4
    py-3
    rounded-xl
    border
    outline-none
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#020817]
          border-cyan-500/10
          text-white
          placeholder:text-slate-500
        `
        : `
          bg-white
          border-slate-300
          text-slate-900
        `
    }
  `}
/>

            <div className="flex items-center gap-3 mt-4">

              <input
                type="checkbox"
                checked={config.dropEnabled}
                onChange={(e) =>
                  handleConfigChange(
                    "dropEnabled",
                    e.target.checked
                  )
                }
                className="w-4 h-4 rounded accent-red-500 cursor-pointer"
              />

              <span className="text-sm">
                Enable Drop Detection
              </span>
            </div>
          </div>

          {/* PUMP */}
          <div
  className={`
    p-5
    rounded-2xl
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-slate-50
          border-slate-200
        `
    }
  `}
>

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Pump Threshold
              </h3>

              <span className="text-green-400">
                {config.pumpThreshold}
              </span>
            </div>

           <input
  type="number"

  min="0"

value={config.pumpThreshold}

onChange={(e) =>
  handleConfigChange(
    "pumpThreshold",
    e.target.value
  )
}

  placeholder="Enter pump Threshold"

  className={`
    w-full
    px-4
    py-3
    rounded-xl
    border
    outline-none
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#020817]
          border-cyan-500/10
          text-white
          placeholder:text-slate-500
        `
        : `
          bg-white
          border-slate-300
          text-slate-900
        `
    }
  `}
/>

            <div className="flex items-center gap-3 mt-4">

              <input
                type="checkbox"
                checked={config.pumpEnabled}
                onChange={(e) =>
                  handleConfigChange(
                    "pumpEnabled",
                    e.target.checked
                  )
                }
                className="w-4 h-4 rounded accent-green-500 cursor-pointer"
              />

              <span className="text-sm">
                Enable Pump Detection
              </span>
            </div>
          </div>

          {/* DUMP */}
          <div
  className={`
    p-5
    rounded-2xl
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-slate-50
          border-slate-200
        `
    }
  `}
>

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Dump Threshold
              </h3>

              <span className="text-red-400">
                {config.dumpThreshold}
              </span>
            </div>

            <input
  type="number"

  min="0"

value={config.dumpThreshold}

onChange={(e) =>
  handleConfigChange(
    "dumpThreshold",
    e.target.value
  )
}

  placeholder="Enter Dump Threshold"

  className={`
    w-full
    px-4
    py-3
    rounded-xl
    border
    outline-none
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#020817]
          border-cyan-500/10
          text-white
          placeholder:text-slate-500
        `
        : `
          bg-white
          border-slate-300
          text-slate-900
        `
    }
  `}
/>

            <div className="flex items-center gap-3 mt-4">

              <input
                type="checkbox"
                checked={config.dumpEnabled}
                onChange={(e) =>
                  handleConfigChange(
                    "dumpEnabled",
                    e.target.checked
                  )
                }
                className="w-4 h-4 rounded accent-red-500 cursor-pointer"
              />

              <span className="text-sm">
                Enable Dump Detection
              </span>
            </div>
          </div>
        </div>
      



    {/*VOLUME SPIKE*/}
<div
  className={`
    mt-4

    p-6
    rounded-2xl
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-slate-50
          border-slate-200
        `
    }
  `}
>

  <div className="flex justify-between mb-3">

    <h3 className="font-semibold">
      Volume Threshold
    </h3>

    <span className="text-violet-400">
      {config.volumeThreshold}
    </span>
  </div>

  <input
  type="number"

  min="0"
value={config.volumeThreshold}

onChange={(e) =>
  handleConfigChange(
    "volumeThreshold",
    e.target.value
  )
}

  placeholder="Enter Volume Threshold"

  className={`
    w-full
    px-4
    py-3
    rounded-xl
    border
    outline-none
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#020817]
          border-cyan-500/10
          text-white
          placeholder:text-slate-500
        `
        : `
          bg-white
          border-slate-300
          text-slate-900
        `
    }
  `}
/>

  <div className="flex items-center gap-3 mt-4">

    <input
      type="checkbox"

      checked={config.volumeEnabled}

      onChange={(e) =>
        handleConfigChange(
          "volumeEnabled",
          e.target.checked
        )
      }

      className="
        w-4
        h-4
        rounded
        accent-violet-500
        cursor-pointer
      "
    />

    <span className="text-sm">
      Enable Volume Detection
    </span>

  </div>
</div>
</div>



      {/* ALERT LIST */}
      <div
        className={`
          relative
          overflow-hidden
          rounded-3xl
          p-6
          shadow-xl
          border
          backdrop-blur-xl
          transition-colors
          duration-300

          ${
            darkMode
              ? "border-white/10 bg-gradient-to-br from-[#0f172a] via-[#071028] to-[#020817]"
              : "border-slate-200 bg-white"
          }
        `}
      >
        {/* radial glow */}
        <div
          className={`
            pointer-events-none
            absolute
            -bottom-24
            -left-24
            w-72
            h-72
            rounded-full
            opacity-20
            blur-3xl
            bg-gradient-to-br
            from-emerald-500/30
            to-cyan-500/5
          `}
        />

        <div className="relative z-10 flex justify-between items-center mb-6 flex-wrap gap-4">

          <div>

            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-semibold">
                Live Alert Feed
              </h2>

              <span
                className={`
                  px-3
                  py-1
                  rounded-full
                  text-xs
                  font-medium
                  border

                  ${
                    darkMode
                      ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                      : "bg-cyan-50 text-cyan-700 border-cyan-200"
                  }
                `}
              >
                {filteredAlerts.length} showing
              </span>

              {(selectedFilter !== "ALL" || selectedSymbol !== "DEFAULT") && (
                <span
                  className={`
                    px-3
                    py-1
                    rounded-full
                    text-xs
                    font-medium
                    border

                    ${
                      darkMode
                        ? "bg-blue-500/10 text-blue-300 border-blue-500/20"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }
                  `}
                >
                  Filtered
                </span>
              )}
            </div>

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
              Monitoring market anomalies
            </p>

          </div>

          <div className="flex gap-3">

            <button
              onClick={() => {
                setSelectedFilter("ALL");
                setSelectedSymbol("DEFAULT");
              }}

              className={`
                px-4
                py-2
                rounded-lg
                text-sm
                font-medium
                transition-all
                duration-300

                ${
                  darkMode
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }
              `}
            >
              Reset Filter
            </button>

            <select
              value={selectedSymbol}

              onChange={(e) =>
                setSelectedSymbol(
                  e.target.value
                )
              }

             className={`
  px-4
  py-2
  rounded-xl
  border
  outline-none
  transition-all
  duration-300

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

              <option value="DEFAULT">
                Default
              </option>

              {allSymbols.map((symbol) => (

                <option
                  key={symbol}
                  value={symbol}
                >
                  {symbol}
                </option>

              ))}
            </select>
          </div>
        </div>

        {filteredAlerts.length === 0 ? (

          <div
            className={`
              relative
              z-10
              text-center
              py-16

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }
            `}
          >
            <div
              className={`
                mx-auto
                mb-4
                w-14
                h-14
                rounded-full
                flex
                items-center
                justify-center
                border

                ${
                  darkMode
                    ? "border-cyan-500/20 bg-cyan-500/5"
                    : "border-slate-200 bg-slate-50"
                }
              `}
            >
              <div
                className={`
                  w-3
                  h-3
                  rounded-full
                  ${
                    darkMode
                      ? "bg-cyan-400/70"
                      : "bg-cyan-500/70"
                  }
                `}
              />
            </div>
            <p className="text-lg font-medium">
              No alerts available
            </p>
            <p className="text-sm mt-2">
              {selectedFilter !== "ALL" || selectedSymbol !== "DEFAULT"
                ? "Try adjusting your filters"
                : "Waiting for incoming alerts..."}
            </p>
          </div>

        ) : (

          <div className="relative z-10 space-y-4 max-h-[700px] overflow-y-auto pr-2">

            {filteredAlerts.map((alert, index) => {

              const type =
                alert.alert_type;

              const label =
                getAlertLabel(type);

              return (

                <div
                  key={index}

                  style={{
                    animation: `fadeInUp 0.4s ease-out ${index * 0.04}s both`
                  }}

                  className={`
                    flex
                    rounded-xl
                    overflow-hidden
                    hover:scale-[1.01]
                    hover:shadow-xl
                    transition-all
                    duration-300

                    ${
                      darkMode
                        ? "hover:shadow-cyan-500/10"
                        : "hover:shadow-slate-300/50"
                    }
                  `}
                >

                  <div
                    className={`
                      w-1.5
                      ${getLeftColor(type)}
                    `}
                  />

<div
  className={`
    w-full
    p-5
    flex
    justify-between
    items-center
    flex-wrap
    gap-4
    border
    transition-all
    duration-300

    ${
      darkMode
        ? `
          bg-[#0f172a]
          border-cyan-500/10
        `
        : `
          bg-white
          border-slate-200
        `
    }
  `}
>
                    <div>

                      <div className="flex items-center gap-3 mb-3 flex-wrap">

                        <h3 className="font-bold text-xl">
                          {alert.symbol || "N/A"}
                        </h3>

                        <span
                          className={`
                            px-3
                            py-1
                            rounded-full
                            text-xs
                            font-medium
                            ${getBadge(type)}
                          `}
                        >
                          {label}
                        </span>
                      </div>

                      <div className={`
  grid
  grid-cols-2
  gap-x-10
  gap-y-2
  text-sm

  ${
    darkMode
      ? "text-slate-300"
      : "text-slate-600"
  }
`}>

                        <p>
  User:

  <span
    className={`
      ml-2

      ${
        darkMode
          ? "text-white"
          : "text-slate-900"
      }
    `}
  >
    {
      alert.userId ||
      alert.userID ||
      alert.user_id ||
      "SYSTEM"
    }
  </span>
</p>

<p>
  Price:

  <span
    className={`
      ml-2

      ${
        darkMode
          ? "text-white"
          : "text-slate-900"
      }
    `}
  >
    ₹ {alert.price || 0}
  </span>
</p>

<p>
  Quantity:

  <span
    className={`
      ml-2

      ${
        darkMode
          ? "text-white"
          : "text-slate-900"
      }
    `}
  >
    {alert.quantity || 0}
  </span>
</p>

<p>
  Time:

  <span
    className={`
      ml-2

      ${
        darkMode
          ? "text-white"
          : "text-slate-900"
      }
    `}
  >
    {formatTime(alert.timestamp)}
  </span>
</p>
                      </div>
                    </div>

                    <div
                      className={`
                        shrink-0
                        flex
                        items-center
                        justify-center
                        w-12
                        h-12
                        rounded-full
                        text-lg
                        font-bold
                        border

                        ${
                          type === "SPIKE" ||
                          type === "VOLUME_SPIKE" ||
                          type === "PUMP_DUMP"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }
                      `}
                    >
                      {type === "SPIKE" ||
                      type === "PUMP_DUMP"
                        ? "▲"
                        : "▼"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Alert;