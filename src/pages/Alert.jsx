import { useEffect, useState } from "react";

import {
  getTotalAlerts,
  getAlertsToday,
  getLatestAlerts,
  getAlertTypeCount
} from "../utils/api.js";

function Alert() {

  const [alerts, setAlerts] = useState([]);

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

    spikeEnabled: true,

    dropEnabled: true,

    pumpEnabled: true,

    dumpEnabled: true,
  });

  // =========================================
  // FETCH ALERTS
  // =========================================

  useEffect(() => {

    fetchAlerts();

    const interval =
      setInterval(fetchAlerts, 5000);

    return () =>
      clearInterval(interval);

  }, [config]);

 const fetchAlerts = async () => {

  try {

    const [
      totalRes,
      todayRes,
      alertsRes,
      typeCountRes
    ] = await Promise.all([

      getTotalAlerts(),

      getAlertsToday(),

      getLatestAlerts(),

      getAlertTypeCount()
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

        // =========================
        // SPIKE
        // =========================

        if (
          type.includes("SPIKE")
        ) {

          normalizedType =
            "SPIKE";
        }

        // =========================
        // DROP
        // =========================

        else if (
          type.includes("DROP")
        ) {

          normalizedType =
            "DROP";
        }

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
    // APPLY CONFIG FILTERS
    // =====================================

    const filteredAlerts =
      alertData.filter((alert) => {

        const price =
          Number(alert.price || 0);

        // SPIKE
        if (
          alert.alert_type === "SPIKE"
        ) {

          return (
            config.spikeEnabled &&
            price >=
              Number(
                config.spikeThreshold
              )
          );
        }

        // DROP
        if (
          alert.alert_type === "DROP"
        ) {

          return (
            config.dropEnabled &&
            price >=
              Number(
                config.dropThreshold
              )
          );
        }

        // PUMP/DUMP
if (
  alert.alert_type ===
  "PUMP_DUMP"
) {

  return (
    (
      config.pumpEnabled ||
      config.dumpEnabled
    ) &&
    price >=
      Math.min(
        Number(config.pumpThreshold),
        Number(config.dumpThreshold)
      )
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
      filteredAlerts.length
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

  } catch (err) {

    console.error(
      "Error fetching alerts",
      err
    );
  }
};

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

          spikeEnabled:
            config.spikeEnabled,

          dropEnabled:
            config.dropEnabled,

          pumpEnabled:
            config.pumpEnabled,

          dumpEnabled:
            config.dumpEnabled,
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
    filter
  }) => (

    <div
      onClick={() =>
        setSelectedFilter(filter)
      }

      className={`
        bg-slate-800
        p-5
        rounded-xl
        shadow
        border
        cursor-pointer
        transition-all
        duration-300

        ${
          selectedFilter === filter
            ? "border-blue-500 scale-[1.02]"
            : "border-slate-700"
        }
      `}
    >

      <p className="text-sm text-gray-400">
        {title}
      </p>

      <h2
        className={`
          text-3xl
          font-bold
          mt-2
          ${color}
        `}
      >
        {value}
      </h2>
    </div>
  );

  return (

    <div className="p-6 text-white">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Surveillance Alerts Dashboard
          </h1>

          <p className="text-gray-400 text-sm mt-1">
            Real-time anomaly monitoring system
          </p>

        </div>

        <span className="text-green-400 text-sm animate-pulse">
          ● LIVE
        </span>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">

        <KPI
          title="Total Alerts"
          value={totalAlerts}
          color="text-white"
          filter="ALL"
        />

        <KPI
          title="Alerts Today"
          value={alertsToday}
          color="text-white"
          filter="ALL"
        />

        <KPI
          title="Spike Alerts"
          value={spikeCount}
          color="text-green-400"
          filter="SPIKE"
        />

        <KPI
          title="Drop Alerts"
          value={dropCount}
          color="text-red-400"
          filter="DROP"
        />

        <KPI
          title="Pump/Dump Alerts"
          value={pumpCount}
          color="text-green-400"
          filter="PUMP_DUMP"
        />
      </div>

      {/* CONFIG PANEL */}
      <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 mb-6">

        <div className="flex justify-between items-center mb-6">

          <div>

            <h2 className="text-xl font-semibold">
              Alert Configuration
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Configure surveillance thresholds
            </p>

          </div>

          <button
            onClick={saveConfig}

            className="
              bg-blue-600
              hover:bg-blue-700
              px-5
              py-2
              rounded-lg
              transition-all
            "
          >
            Save Config
          </button>
        </div>

        {/* GRID */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* SPIKE */}
          <div className="bg-slate-800 p-5 rounded-xl">

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Spike Threshold
              </h3>

              <span className="text-green-400">
                {config.spikeThreshold}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="100"
              value={config.spikeThreshold}
              onChange={(e) =>
                handleConfigChange(
                  "spikeThreshold",
                  e.target.value
                )
              }
              className="w-full"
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
              />

              <span className="text-sm">
                Enable Spike Detection
              </span>
            </div>
          </div>

          {/* DROP */}
          <div className="bg-slate-800 p-5 rounded-xl">

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Drop Threshold
              </h3>

              <span className="text-red-400">
                {config.dropThreshold}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="100"
              value={config.dropThreshold}
              onChange={(e) =>
                handleConfigChange(
                  "dropThreshold",
                  e.target.value
                )
              }
              className="w-full"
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
              />

              <span className="text-sm">
                Enable Drop Detection
              </span>
            </div>
          </div>

          {/* PUMP */}
          <div className="bg-slate-800 p-5 rounded-xl">

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Pump Threshold
              </h3>

              <span className="text-green-400">
                {config.pumpThreshold}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="100"
              value={config.pumpThreshold}
              onChange={(e) =>
                handleConfigChange(
                  "pumpThreshold",
                  e.target.value
                )
              }
              className="w-full"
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
              />

              <span className="text-sm">
                Enable Pump Detection
              </span>
            </div>
          </div>

          {/* DUMP */}
          <div className="bg-slate-800 p-5 rounded-xl">

            <div className="flex justify-between mb-3">

              <h3 className="font-semibold">
                Dump Threshold
              </h3>

              <span className="text-red-400">
                {config.dumpThreshold}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="100"
              value={config.dumpThreshold}
              onChange={(e) =>
                handleConfigChange(
                  "dumpThreshold",
                  e.target.value
                )
              }
              className="w-full"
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
              />

              <span className="text-sm">
                Enable Dump Detection
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ALERT LIST */}
      <div className="bg-slate-900 rounded-xl p-5 shadow border border-slate-800">

        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">

          <div>

            <h2 className="text-xl font-semibold">
              Live Alert Feed
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Monitoring market anomalies
            </p>

          </div>

          <div className="flex gap-3">

            <button
              onClick={() =>
                setSelectedFilter("ALL")
              }

              className="
                bg-blue-600
                px-4
                py-2
                rounded-lg
                text-sm
              "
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

              className="
                bg-slate-800
                border
                border-slate-700
                text-white
                px-4
                py-2
                rounded-lg
                outline-none
              "
            >

              <option value="DEFAULT">
                Default
              </option>

              {[...new Set(
                alerts.map(
                  (a) => a.symbol
                )
              )].map((symbol) => (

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

          <p className="text-gray-500 text-center py-10">
            No alerts available
          </p>

        ) : (

          <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2">

            {filteredAlerts.map((alert, index) => {

              const type =
                alert.alert_type;

              const label =
                getAlertLabel(type);

              return (

                <div
                  key={index}

                  className="
                    flex
                    rounded-xl
                    overflow-hidden
                    hover:scale-[1.01]
                    transition-all
                    duration-300
                  "
                >

                  <div
                    className={`
                      w-1.5
                      ${getLeftColor(type)}
                    `}
                  />

                  <div className="bg-slate-800 w-full p-5 flex justify-between items-center flex-wrap gap-4">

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

                      <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-gray-300">

                        <p>
                          User:
                          <span className="text-white ml-2">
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
                          <span className="text-white ml-2">
                            ₹ {alert.price || 0}
                          </span>
                        </p>

                        <p>
                          Quantity:
                          <span className="text-white ml-2">
                            {alert.quantity || 0}
                          </span>
                        </p>

                        <p>
                          Time:
                          <span className="text-white ml-2">
                            {formatTime(
                              alert.timestamp
                            )}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="text-3xl">

                      {type === "SPIKE" ||
                      type === "PUMP_DUMP"
                        ? "📈"
                        : "📉"}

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