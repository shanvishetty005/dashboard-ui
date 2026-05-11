import React from "react";

function KPIcards({
  stockSummary = {},
  spikeAlerts = 0,
  dropAlerts = 0
}) {

  // Format Numbers
  const formatNumber = (num) => {

    if (
      num === null ||
      num === undefined
    ) {
      return "--";
    }

    return new Intl.NumberFormat().format(num);
  };

  // Reusable Card
  const Card = ({
    title,
    value,
    color,
    icon
  }) => (

    <div
      className="
      bg-[#1e293b]
      p-4
      sm:p-5
      rounded-2xl
      shadow-lg
      hover:scale-[1.02]
      transition-all
      duration-300
      border
      border-slate-700
      min-w-0
      overflow-hidden
      "
    >

      {/* TOP */}
      <div className="flex justify-between items-center gap-2">

        <p className="text-gray-400 text-sm">
          {title}
        </p>

        <span className="text-2xl flex-shrink-0">
          {icon}
        </span>

      </div>

      {/* VALUE */}
      <h2
        className={`
          text-2xl
          sm:text-3xl
          lg:text-4xl
          font-bold
          mt-4
          ${color}
          break-words
          overflow-hidden
          leading-tight
        `}
      >
        {value}
      </h2>

    </div>
  );

  return (

    <div
      className="
      grid
      grid-cols-1
      sm:grid-cols-2
      lg:grid-cols-3
      xl:grid-cols-6
      gap-5
      "
    >

      {/* LTP */}
      <Card
        title="Last Traded Price"

        value={`₹ ${formatNumber(
          stockSummary?.ltp
        )}`}

        color="text-blue-400"

        
      />

      {/* DAY HIGH */}
      <Card
        title="Day High"

        value={`₹ ${formatNumber(
          stockSummary?.high
        )}`}

        color="text-green-400"

        
      />

      {/* DAY LOW */}
      <Card
        title="Day Low"

        value={`₹ ${formatNumber(
          stockSummary?.low
        )}`}

        color="text-red-400"

        
      />

      {/* TOTAL VOLUME */}
      <Card
        title="Total Volume"

        value={formatNumber(
          stockSummary?.volume
        )}

        color="text-yellow-400"

        
      />

      {/* TOTAL TRADES */}
      <Card
        title="Total Trades"

        value={formatNumber(
          stockSummary?.totalTrades
        )}

        color="text-cyan-400"

        
      />

      {/* CHANGE PERCENT */}
      <Card
        title="Change %"

        value={`${formatNumber(
          stockSummary?.changePercent
        )}%`}

        color={
          stockSummary?.changePercent >= 0
            ? "text-green-400"
            : "text-red-400"
        }

        icon={
          stockSummary?.changePercent >= 0
            ? "🟢"
            : "🔴"
        }
      />

    </div>
  );
}

export default KPIcards;