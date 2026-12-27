import type {
  LatencySeries,
  LatencyChartPoint,
} from '../../utils/latency';

import {
  formatLatency,
} from '../../utils/latency';

interface LatencyTooltipProps {
  active?: boolean;
  label?: string | number;
  data: LatencyChartPoint[];
  series: LatencySeries[];
  metricLabel: string;
}

export function LatencyTooltip({
  active,
  label,
  data,
  series,
  metricLabel,
}: LatencyTooltipProps) {
  if (!active || label == null) {
    return null;
  }

  const timestamp = Number(label);

  const point = data.find(
    (item) => item.timestamp === timestamp,
  );

  if (!point) {
    return null;
  }

  return (
    <div className="min-w-56 rounded-xl border border-sentinel-border bg-sentinel-surface p-4 shadow-xl">

      <p className="text-xs font-semibold">
        {new Date(
          timestamp,
        ).toLocaleString()}
      </p>

      <p className="mt-1 text-[11px] text-sentinel-muted">
        {metricLabel}
      </p>

      <div className="mt-3 space-y-3">

        {series.map((service) => (
          <div
            key={service.id}
            className="flex items-center justify-between gap-5"
          >

            <div className="flex items-center gap-2">

              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    service.color,
                }}
              />

              <span className="text-xs text-sentinel-muted">
                {service.name}
              </span>

            </div>

            <span className="text-xs font-semibold tabular-nums">
              {formatLatency(
                point[service.id],
              )}
            </span>

          </div>
        ))}

      </div>

    </div>
  );
}