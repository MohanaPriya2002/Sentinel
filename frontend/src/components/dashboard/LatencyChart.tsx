import { useMemo } from 'react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import type {
  LatencyDataPoint,
  LatencyMetric,
} from '../../types/analytics.types';

import {
  buildLatencyChartData,
  getLatencySeries,
  formatChartTime,
} from '../../utils/latency';

import {
  LatencyTooltip,
} from './LatencyTooltip';

interface LatencyChartProps {
  data: LatencyDataPoint[];
  metric: LatencyMetric;
  window: string;
  monitorId?: string;
}

export function LatencyChart({
  data,
  metric,
  window,
  monitorId,
}: LatencyChartProps) {
  const series = useMemo(
    () => getLatencySeries(data),
    [data],
  );

  const chartData = useMemo(
    () => buildLatencyChartData(
      data,
      metric,
    ),
    [data, metric],
  );

  const visibleSeries = series.filter(
    (service) =>
      !monitorId ||
      service.id === monitorId,
  );

  const metricLabel =
    metric === 'averageLatencyMs'
      ? 'Average latency'
      : 'P95 latency';

  const hasValues = chartData.some(
    (point) =>
      visibleSeries.some(
        (service) =>
          point[service.id] != null,
      ),
  );

  if (
    chartData.length === 0 ||
    !hasValues
  ) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-sentinel-muted">
        No latency measurements available.
      </div>
    );
  }

  return (
    <div>

      <div className="h-80 min-w-0">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <LineChart
            data={chartData}
            margin={{
              top: 15,
              right: 15,
              bottom: 10,
              left: 0,
            }}
          >

            <CartesianGrid
              stroke="#263449"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="timestamp"
              tickFormatter={(value) =>
                formatChartTime(
                  Number(value),
                  window,
                )
              }
              tick={{
                fill: '#94a3b8',
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />

            <YAxis
              domain={[0, 'auto']}
              tick={{
                fill: '#94a3b8',
                fontSize: 11,
              }}
              tickFormatter={(value) =>
                `${value} ms`
              }
              axisLine={false}
              tickLine={false}
              width={65}
            />

            <Tooltip
              cursor={{
                stroke: '#475569',
                strokeDasharray: '4 4',
              }}
              content={({ active, label }) => (
                <LatencyTooltip
                  active={active}
                  label={
                    typeof label === 'number' ||
                    typeof label === 'string'
                      ? label
                      : undefined
                  }
                  data={chartData}
                  series={visibleSeries}
                  metricLabel={metricLabel}
                />
              )}
            />

            {visibleSeries.map((service) => (
              <Line
                key={service.id}
                name={service.name}
                dataKey={service.id}
                type="linear"
                stroke={service.color}
                strokeWidth={2}
                dot={{
                  r: 3,
                  fill: service.color,
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  stroke: '#111827',
                  strokeWidth: 2,
                }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}

          </LineChart>

        </ResponsiveContainer>

      </div>

      {/* Chart legend */}

      <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-3">

        {visibleSeries.map((service) => (
          <div
            key={service.id}
            className="flex items-center gap-2"
          >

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
        ))}

      </div>

      {chartData.length === 1 && (
        <p className="mt-4 text-center text-xs text-sentinel-muted">
          One historical time bucket is
          currently available. Trend lines
          will appear as more buckets
          are recorded.
        </p>
      )}

    </div>
  );
}