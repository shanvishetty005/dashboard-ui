// Utilities to bound large realtime arrays before they reach chart components.
//
// With ~3000 transactions/sec, the raw arrays returned by the API can hit
// tens of thousands of entries per 5s poll. Rendering that many points in
// Plotly (and re-aggregating it on every render in each chart) is what
// causes the dashboard to crash / lag. These helpers aggregate by minute
// and cap the result, so every consumer downstream receives a small,
// stable-size dataset.

const MAX_BUCKETS = 500; // hard cap on points kept per series

// Bucket key = "YYYY-MM-DDTHH:MM" (per-minute granularity, sortable).
const minuteKey = (t) => {
  const d = t instanceof Date ? t : new Date(t);
  if (Number.isNaN(d.getTime())) return null;
  // YYYY-MM-DDTHH:MM
  return d.toISOString().slice(0, 16);
};

// Aggregate price ticks into per-minute OHLC buckets.
// Input:  [{ time, price }, ...]
// Output: [{ time, price, open, high, low, close, volatility }, ...]
//   - price       = mean(price) for the bucket (used by line/area/scatter)
//   - open/high/low/close = OHLC for the bucket (used by candlestick)
//   - volatility  = high - low (used by heatmap)
// Length is capped at maxBuckets (most recent kept), sorted by time.
export function downsamplePrice(rawData, maxBuckets = MAX_BUCKETS) {
  if (!Array.isArray(rawData) || rawData.length === 0) return [];

  // key -> { sum, count, open, high, low, close, time }
  const sums = new Map();
  for (let i = 0; i < rawData.length; i++) {
    const d = rawData[i];
    if (!d) continue;
    const key = minuteKey(d.time);
    if (!key) continue;
    const price = Number(d.price);
    if (Number.isNaN(price)) continue;

    const cur = sums.get(key);
    if (cur) {
      cur.sum += price;
      cur.count += 1;
      if (price > cur.high) cur.high = price;
      if (price < cur.low) cur.low = price;
      cur.close = price; // last seen wins
    } else {
      sums.set(key, {
        sum: price,
        count: 1,
        open: price,
        high: price,
        low: price,
        close: price,
        time: d.time,
      });
    }
  }

  const keys = Array.from(sums.keys()).sort();
  const trimmed = keys.length > maxBuckets ? keys.slice(-maxBuckets) : keys;

  const out = new Array(trimmed.length);
  for (let i = 0; i < trimmed.length; i++) {
    const v = sums.get(trimmed[i]);
    out[i] = {
      time: v.time,
      price: v.sum / v.count,
      open: v.open,
      high: v.high,
      low: v.low,
      close: v.close,
      volatility: v.high - v.low,
    };
  }
  return out;
}

// Aggregate volume ticks into per-minute sums.
// Input:  [{ time, volume }, ...]
// Output: [{ time, volume }, ...]  (length <= MAX_BUCKETS, sorted by time)
export function downsampleVolume(rawData, maxBuckets = MAX_BUCKETS) {
  if (!Array.isArray(rawData) || rawData.length === 0) return [];

  const sums = new Map();
  for (let i = 0; i < rawData.length; i++) {
    const d = rawData[i];
    if (!d) continue;
    const key = minuteKey(d.time);
    if (!key) continue;
    const vol = Number(d.volume);
    if (Number.isNaN(vol)) continue;

    const cur = sums.get(key);
    if (cur) {
      cur.volume += vol;
    } else {
      sums.set(key, { volume: vol, time: d.time });
    }
  }

  const keys = Array.from(sums.keys()).sort();
  const trimmed = keys.length > maxBuckets ? keys.slice(-maxBuckets) : keys;

  const out = new Array(trimmed.length);
  for (let i = 0; i < trimmed.length; i++) {
    const v = sums.get(trimmed[i]);
    out[i] = { time: v.time, volume: v.volume };
  }
  return out;
}
