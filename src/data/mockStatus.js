export const mockStatus = {
  summary: {
    queued: 4,
    processing: 3,
    success: 10,
    failed: 2,
    reopened: 1,
  },

  records: [
    {
      id: "status_001",
      symbol: "AAPL",
      type: "INVALID_QUANTITY",
      status: "Failed",
      message: "Quantity is less than or equal to zero",
      timestamp: "2026-05-01T10:30:00Z"
    },
    {
      id: "status_002",
      symbol: "IBM",
      type: "INVALID_PRICE",
      status: "Processing",
      message: "Validating price",
      timestamp: "2026-05-01T11:00:00Z"
    },
    {
      id: "status_003",
      symbol: "TSLA",
      type: "INVALID_PRICE",
      status: "Success",
      message: "Resolved successfully",
      timestamp: "2026-05-01T11:10:00Z"
    },
    {
      id: "status_004",
      symbol: "INFY",
      type: "INVALID_QUANTITY",
      status: "Queued",
      message: "Waiting in queue",
      timestamp: "2026-05-01T11:20:00Z"
    },
    {
      id: "status_005",
      symbol: "RELIANCE",
      type: "COMPLETELY_INVALID",
      status: "Reopened",
      message: "Reprocessing after failure",
      timestamp: "2026-05-01T11:40:00Z"
    }
  ]
};