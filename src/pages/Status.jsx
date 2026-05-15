import { mockStatus } from "../data/mockStatus";

function Status({
  darkMode,
  setDarkMode,
}) {

  const alerts = mockStatus.records;
  const statusCount = mockStatus.summary;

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
            System Status Dashboard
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
            Infrastructure & surveillance monitoring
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
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "bg-cyan-100 text-cyan-700 border border-cyan-200"
              }
            `}
          >
            ● SYSTEM ACTIVE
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
            `}
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

        </div>

      </div>

      {/* STATUS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">

        {Object.entries(statusCount).map(([key, value]) => (

          <div
            key={key}

            className={`
              p-5
              rounded-2xl
              text-center
              border
              shadow-lg
              transition-all
              duration-300

              ${
                darkMode
                  ? `
                    bg-[#071028]
                    border-cyan-500/10
                  `
                  : `
                    bg-white
                    border-slate-200
                  `
              }
            `}
          >

            <h2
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
              {value}
            </h2>

            <p
              className={`
                text-sm
                mt-2
                capitalize

                ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }
              `}
            >
              {key}
            </p>

          </div>

        ))}
      </div>

      {/* STATUS TABLE */}
      <div
        className={`
          rounded-2xl
          p-5
          border
          shadow-lg
          overflow-x-auto
          transition-all
          duration-300

          ${
            darkMode
              ? `
                bg-[#071028]
                border-cyan-500/10
              `
              : `
                bg-white
                border-slate-200
              `
          }
        `}
      >

        <h2
          className={`
            text-xl
            font-semibold
            mb-4

            ${
              darkMode
                ? "text-white"
                : "text-slate-900"
            }
          `}
        >
          Alert Status List
        </h2>

        <table className="w-full text-sm">

          <thead
            className={`
              border-b

              ${
                darkMode
                  ? "text-slate-400 border-slate-700"
                  : "text-slate-500 border-slate-200"
              }
            `}
          >

            <tr>

              <th className="text-left p-3">
                Symbol
              </th>

              <th className="text-left p-3">
                Type
              </th>

              <th className="text-left p-3">
                Status
              </th>

              <th className="text-left p-3">
                Time
              </th>

              <th className="text-left p-3">
                Message
              </th>

            </tr>

          </thead>

          <tbody>

            {alerts.map((alert) => (

              <tr
                key={alert.id}

                className={`
                  border-b
                  transition-all
                  duration-200

                  ${
                    darkMode
                      ? `
                        border-slate-800
                        hover:bg-slate-800/50
                      `
                      : `
                        border-slate-100
                        hover:bg-slate-50
                      `
                  }
                `}
              >

                <td
                  className={`
                    p-3

                    ${
                      darkMode
                        ? "text-white"
                        : "text-slate-900"
                    }
                  `}
                >
                  {alert.symbol}
                </td>

                <td
                  className={`
                    p-3

                    ${
                      darkMode
                        ? "text-slate-300"
                        : "text-slate-600"
                    }
                  `}
                >
                  {alert.type}
                </td>

                {/* STATUS BADGE */}
                <td className="p-3">

                  <span
                    className={`
                      px-3
                      py-1
                      rounded-full
                      text-xs
                      font-medium

                      ${
                        alert.status === "Success"
                          ? "bg-green-500 text-white"
                          : alert.status === "Failed"
                          ? "bg-red-500 text-white"
                          : alert.status === "Processing"
                          ? "bg-blue-500 text-white"
                          : alert.status === "Queued"
                          ? "bg-yellow-500 text-black"
                          : "bg-orange-500 text-white"
                      }
                    `}
                  >
                    {alert.status}
                  </span>

                </td>

                <td
                  className={`
                    p-3

                    ${
                      darkMode
                        ? "text-slate-300"
                        : "text-slate-600"
                    }
                  `}
                >
                  {new Date(alert.timestamp)
                    .toLocaleTimeString()}
                </td>

                <td
                  className={`
                    p-3

                    ${
                      darkMode
                        ? "text-slate-300"
                        : "text-slate-600"
                    }
                  `}
                >
                  {alert.message}
                </td>

              </tr>

            ))}

          </tbody>
        </table>

      </div>

      {/* SYSTEM HEALTH */}
      <div
        className={`
          mt-8
          p-5
          rounded-2xl
          border
          shadow-lg
          transition-all
          duration-300

          ${
            darkMode
              ? `
                bg-[#071028]
                border-cyan-500/10
              `
              : `
                bg-white
                border-slate-200
              `
          }
        `}
      >

        <h2
          className={`
            text-lg
            font-semibold
            mb-4

            ${
              darkMode
                ? "text-white"
                : "text-slate-900"
            }
          `}
        >
          System Health
        </h2>

        <div className="flex flex-wrap gap-6 text-sm">

          <p>
            API:
            <span className="text-green-500 ml-2">
              Running
            </span>
          </p>

          <p>
            Kafka:
            <span className="text-green-500 ml-2">
              Connected
            </span>
          </p>

          <p>
            Database:
            <span className="text-green-500 ml-2">
              Active
            </span>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Status;