import { mockStatus } from "../data/mockStatus";

function Status() {
  
  const alerts = mockStatus.records;
  const statusCount = mockStatus.summary;

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Status Page</h1>

      {/*Status Cards */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        {Object.entries(statusCount).map(([key, value]) => (
          <div
            key={key}
            className="bg-slate-800 p-4 rounded-xl text-center shadow"
          >
            <h2 className="text-xl font-bold">{value}</h2>
            <p className="text-sm text-gray-400 capitalize">{key}</p>
          </div>
        ))}
      </div>

      {/*Status Table */}
      <div className="bg-slate-800 rounded-xl p-4 shadow">
        <h2 className="text-lg font-semibold mb-4">Alert Status List</h2>

        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-slate-600">
            <tr>
              <th className="text-left p-2">Symbol</th>
              <th className="text-left p-2">Type</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Time</th>
              <th className="text-left p-2">Message</th>
            </tr>
          </thead>

          <tbody>
            {alerts.map((alert) => (
              <tr
                key={alert.id}
                className="border-b border-slate-700 hover:bg-slate-700"
              >
                <td className="p-2">{alert.symbol}</td>
                <td className="p-2">{alert.type}</td>

                {/* Status Badge */}
                <td className="p-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      alert.status === "Success"
                        ? "bg-green-600"
                        : alert.status === "Failed"
                        ? "bg-red-600"
                        : alert.status === "Processing"
                        ? "bg-blue-600"
                        : alert.status === "Queued"
                        ? "bg-yellow-600"
                        : "bg-orange-600"
                    }`}
                  >
                    {alert.status}
                  </span>
                </td>

                <td className="p-2">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </td>

                <td className="p-2 text-gray-300">
                  {alert.message}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔹 System Health */}
      <div className="mt-8 bg-slate-800 p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-3">System Health</h2>
        <div className="flex gap-6 text-sm">
          <p>API: <span className="text-green-400">Running</span></p>
          <p>Kafka: <span className="text-green-400">Connected</span></p>
          <p>Database: <span className="text-green-400">Active</span></p>
        </div>
      </div>
    </div>
  );
}

export default Status;