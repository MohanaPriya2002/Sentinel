import {
  useMemo,
  useState,
} from 'react';

import {
  ChartNoAxesCombined,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';

import {
  Panel,
} from '../ui/Panel';

import {
  LatencyChart,
} from './LatencyChart';

import {
  useLatencyAnalytics,
} from '../../hooks/useLatencyAnalytics';

import {
  getLatencySeries,
  formatLatency,
} from '../../utils/latency';

import type {
  LatencyMetric,
  AnalyticsWindow,
} from '../../types/analytics.types';

export function PerformancePanel() {
  const [metric, setMetric] =
    useState<LatencyMetric>(
      'averageLatencyMs',
    );

  const [selectedMonitor, setSelectedMonitor] =
    useState('all');

  const [window, setWindow] =
  useState<AnalyticsWindow>('24h');

  const latency =
    useLatencyAnalytics(window);

  const points = useMemo(
    () => latency.data?.data ?? [],
    [latency.data],
  );

  const services = useMemo(
    () => getLatencySeries(points),
    [points],
  );

  const activeMonitor =
    services.some(
      (service) =>
        service.id === selectedMonitor,
    )
      ? selectedMonitor
      : 'all';

  const filteredPoints = useMemo(
    () =>
      activeMonitor === 'all'
        ? points
        : points.filter(
            (point) =>
              point.monitorId ===
              activeMonitor,
          ),
    [points, activeMonitor],
  );

  const totalChecks =
    filteredPoints.reduce(
      (sum, point) =>
        sum + point.totalChecks,
      0,
    );

  const metricValues = filteredPoints
    .map((point) => point[metric])
    .filter(
      (value): value is number =>
        value != null &&
        Number.isFinite(value),
    );

  const peakLatency =
    metricValues.length > 0
      ? Math.max(...metricValues)
      : null;

  const serviceCount = new Set(
    filteredPoints.map(
      (point) => point.monitorId,
    ),
  ).size;

  return (
    <Panel
      title="Service performance"
      description="Historical response time and latency trends"
      icon={ChartNoAxesCombined}
      className="xl:col-span-2"
      action={
        latency.isFetching ? (
          <RefreshCw
            size={16}
            className="text-sentinel-primary motion-safe:animate-spin"
            aria-label="Refreshing latency data"
          />
        ) : null
      }
    >

      {/* Performance summary */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-lg border border-sentinel-border bg-sentinel-bg/40 p-4">

          <p className="text-xs text-sentinel-muted">
            Total checks
          </p>

          <p className="mt-2 text-xl font-semibold tabular-nums">
            {latency.data
              ? totalChecks.toLocaleString()
              : '\u2014'}
          </p>

        </div>

        <div className="rounded-lg border border-sentinel-border bg-sentinel-bg/40 p-4">

          <p className="text-xs text-sentinel-muted">
            {metric === 'averageLatencyMs'
              ? 'Peak bucket average'
              : 'Peak bucket P95'}
          </p>

          <p className="mt-2 text-xl font-semibold tabular-nums">
            {formatLatency(peakLatency)}
          </p>

        </div>

        <div className="rounded-lg border border-sentinel-border bg-sentinel-bg/40 p-4">

          <p className="text-xs text-sentinel-muted">
            Services with data
          </p>

          <p className="mt-2 text-xl font-semibold tabular-nums">
            {latency.data
              ? serviceCount
              : '\u2014'}
          </p>

        </div>

      </div>

      {/* Chart controls */}

      <div className="my-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex rounded-lg border border-sentinel-border bg-sentinel-bg p-1">

          {(
            [
              {
                value: 'averageLatencyMs',
                label: 'Average',
              },
              {
                value: 'p95LatencyMs',
                label: 'P95',
              },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={
                metric === option.value
              }
              onClick={() =>
                setMetric(option.value)
              }
              className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                metric === option.value
                  ? 'bg-sentinel-primary/10 text-sentinel-primary'
                  : 'text-sentinel-muted hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}

        </div>

        <div className="flex flex-wrap items-center gap-2">

          <select
            aria-label="Filter service"
            value={activeMonitor}
            onChange={(event) =>
              setSelectedMonitor(
                event.target.value,
              )
            }
            className="max-w-full rounded-lg border border-sentinel-border bg-sentinel-bg px-3 py-2 text-xs text-sentinel-muted"
          >

            <option value="all">
              All services
            </option>

            {services.map((service) => (
              <option
                key={service.id}
                value={service.id}
              >
                {service.name}
              </option>
            ))}

          </select>

          <div
  role="group"
  aria-label="Reporting window"
  className="flex rounded-lg border border-sentinel-border bg-sentinel-bg p-1"
>
  {(
    [
      '1h',
      '24h',
      '7d',
      '30d',
    ] as const
  ).map((option) => (
    <button
      key={option}
      type="button"
      aria-pressed={window === option}
      onClick={() => setWindow(option)}
      className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${
        window === option
          ? 'bg-sentinel-primary/10 text-sentinel-primary'
          : 'text-sentinel-muted hover:text-white'
      }`}
    >
      {option}
    </button>
  ))}
</div>

        </div>

      </div>

      {/* Error state */}

      {latency.isError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-sentinel-warning/20 bg-sentinel-warning/5 p-3"
        >

          <AlertTriangle
            size={17}
            className="shrink-0 text-sentinel-warning"
          />

          <p className="flex-1 text-xs text-sentinel-warning">
            Unable to refresh latency data.
          </p>

          <button
            type="button"
            onClick={() => {
              void latency.refetch();
            }}
            className="text-xs text-sentinel-primary"
          >
            Retry
          </button>

        </div>
      )}

      {/* Chart */}

      {latency.isPending ? (
        <div className="h-80 rounded-lg bg-sentinel-elevated motion-safe:animate-pulse" />
      ) : (
        <LatencyChart
          data={points}
          metric={metric}
          window={window}
          monitorId={
            activeMonitor === 'all'
              ? undefined
              : activeMonitor
          }
        />
      )}

      {/* Reporting information */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sentinel-border pt-4 text-[11px] text-sentinel-muted">

        <span>
          Aggregation:
          {' '}
          {latency.data?.bucket ?? '\u2014'}
        </span>

        <span>
          {latency.dataUpdatedAt
            ? `Updated: ${new Date(
                latency.dataUpdatedAt,
              ).toLocaleTimeString()}`
            : 'Waiting for analytics'}
        </span>

      </div>

    </Panel>
  );
}