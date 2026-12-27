import type {
  LatencyDataPoint,
  LatencyMetric,
} from '../types/analytics.types';

export interface LatencySeries {
  id: string;
  name: string;
  color: string;
}

export interface LatencyChartPoint {
  timestamp: number;

  [key: string]: number | null;
}

const SERIES_COLORS = [
  '#2dd4bf',
  '#818cf8',
  '#fbbf24',
  '#f472b6',
  '#38bdf8',
  '#a78bfa',
  '#fb923c',
  '#4ade80',
];

export function getLatencySeries(
  data: LatencyDataPoint[],
): LatencySeries[] {
  const services = new Map<string, string>();

  for (const point of data) {
    services.set(
      point.monitorId,
      point.name,
    );
  }

  return Array.from(services.entries())
    .sort((a, b) =>
      a[0].localeCompare(b[0]),
    )
    .map(([id, name], index) => ({
      id,
      name,
      color:
        SERIES_COLORS[
          index % SERIES_COLORS.length
        ],
    }));
}

export function buildLatencyChartData(
  data: LatencyDataPoint[],
  metric: LatencyMetric,
): LatencyChartPoint[] {
  const buckets = new Map<
    number,
    LatencyChartPoint
  >();

  for (const point of data) {
    const timestamp = new Date(
      point.timestamp,
    ).getTime();

    if (!Number.isFinite(timestamp)) {
      continue;
    }

    let bucket = buckets.get(timestamp);

    if (!bucket) {
      bucket = { timestamp };

      buckets.set(timestamp, bucket);
    }

    bucket[point.monitorId] =
      point[metric] ?? null;
  }

  return Array.from(buckets.values()).sort(
    (a, b) => a.timestamp - b.timestamp,
  );
}

export function formatLatency(
  value: number | null | undefined,
): string {
  if (
    value == null ||
    !Number.isFinite(value)
  ) {
    return '\u2014';
  }

  return `${Math.round(value).toLocaleString()} ms`;
}

export function formatChartTime(
  timestamp: number,
  window: string,
): string {
  const date = new Date(timestamp);

  switch (window) {
    case '1h':
    case '24h':
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

    case '7d':
      return date.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

    case '30d':
      return date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      });

    default:
      return date.toLocaleString();
  }
}