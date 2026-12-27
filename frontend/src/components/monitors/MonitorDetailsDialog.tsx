import { useEffect, useRef, useState } from 'react';

import {
  X,
  Server,
  Activity,
  Clock3,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

import { MonitorStatusBadge } from './MonitorStatusBadge';

import type { useMonitorManagement } from '../../hooks/useMonitorManagement';

import type {
  HealthCheckStatus,
} from '../../types/monitor.types';

type MonitorRow =
  ReturnType<typeof useMonitorManagement>['monitors'][number];

type HistoryFilter = 'all' | HealthCheckStatus;

interface MonitorDetailsDialogProps {
  row: MonitorRow;
  onClose: () => void;
}

function formatLatency(value?: number | null) {
  return value == null
    ? '—'
    : `${Math.round(value).toLocaleString()} ms`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

const statusStyles: Record<HealthCheckStatus, string> = {
  UP: 'bg-green-500/10 text-green-400',
  DEGRADED: 'bg-yellow-500/10 text-yellow-400',
  DOWN: 'bg-red-500/10 text-red-400',
};

export function MonitorDetailsDialog({
  row,
  onClose,
}: MonitorDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [filter, setFilter] =
    useState<HistoryFilter>('all');

  const {
    monitor,
    analytics,
    checks,
    latestCheck,
    displayStatus,
    isLoading,
    hasError,
  } = row;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const recentChecks = checks.slice(0, 100);

  const filteredChecks = recentChecks.filter(
    (check) =>
      filter === 'all' || check.status === filter,
  );

  const chartData = [...recentChecks]
    .reverse()
    .map((check) => ({
      time: new Date(
        check.checkedAt,
      ).toLocaleTimeString(),
      latency: check.responseTimeMs,
    }));

  const availability =
    analytics?.availabilityPercentage;

  const metrics = [
    {
      label: 'Availability (24h)',
      value:
        availability == null
          ? '—'
          : `${Number(availability.toFixed(2))}%`,
      icon: ShieldCheck,
    },
    {
      label: 'Latest latency',
      value: formatLatency(
        latestCheck?.responseTimeMs,
      ),
      icon: Activity,
    },
    {
      label: 'Check interval',
      value: `${monitor.intervalSeconds}s`,
      icon: Clock3,
    },
    {
      label: 'Timeout',
      value: formatLatency(monitor.timeoutMs),
      icon: Clock3,
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="monitor-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[95vw] max-w-5xl overflow-y-auto rounded-2xl border border-sentinel-border bg-sentinel-surface p-0 text-slate-100 shadow-2xl backdrop:bg-black/70"
    >
      {/* Header */}

      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-sentinel-border bg-sentinel-surface p-5">

        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sentinel-primary/10">
            <Server
              size={23}
              className="text-sentinel-primary"
            />
          </div>

          <div>
            <h2
              id="monitor-details-title"
              className="text-lg font-semibold"
            >
              {monitor.name}
            </h2>

            <p className="mt-1 text-xs text-sentinel-muted">
              {monitor.targetKey} · Monitor details
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <MonitorStatusBadge status={displayStatus} />

          <button
            type="button"
            aria-label="Close monitor details"
            onClick={onClose}
            className="rounded-lg p-2 text-sentinel-muted hover:bg-sentinel-elevated hover:text-white"
          >
            <X size={20} />
          </button>

        </div>

      </div>

      <div className="space-y-6 p-5">

        {hasError && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-400"
          >
            <AlertTriangle size={18} />
            Some monitoring data is unavailable.
            Previously recorded data may be displayed.
          </div>
        )}

        {/* Metrics */}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          {metrics.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border border-sentinel-border bg-sentinel-elevated p-4"
            >
              <div className="flex items-center gap-2 text-xs text-sentinel-muted">
                <Icon
                  size={15}
                  className="text-sentinel-primary"
                />
                {label}
              </div>

              <p className="mt-3 text-xl font-semibold">
                {value}
              </p>
            </div>
          ))}

        </div>

        {/* Response time chart */}

        <section className="rounded-xl border border-sentinel-border p-4">

          <h3 className="font-semibold">
            Response time history
          </h3>

          <p className="mt-1 text-xs text-sentinel-muted">
            Latency across the latest 100 recorded checks.
          </p>

          {isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-lg bg-sentinel-elevated" />
          ) : chartData.some(
            (point) => point.latency !== null,
          ) ? (
            <div className="mt-5 h-64 w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    bottom: 5,
                    left: 0,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#293548"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                    minTickGap={40}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                    unit=" ms"
                    width={75}
                    domain={[0, 'auto']}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      border: '1px solid #293548',
                      borderRadius: '8px',
                      color: '#f1f5f9',
                    }}
                    labelStyle={{
                      color: '#94a3b8',
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="latency"
                    name="Latency (ms)"
                    stroke="#2dd4bf"
                    strokeWidth={2}
                    dot={chartData.length === 1}
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />

                </LineChart>
              </ResponsiveContainer>

            </div>
          ) : (
            <p className="py-16 text-center text-sm text-sentinel-muted">
              No response time data available.
            </p>
          )}

        </section>

        {/* Health check history */}

        <section className="overflow-hidden rounded-xl border border-sentinel-border">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sentinel-border p-4">

            <div>
              <h3 className="font-semibold">
                Health check history
              </h3>

              <p className="mt-1 text-xs text-sentinel-muted">
                Showing {filteredChecks.length} of{' '}
                {recentChecks.length} recorded checks
              </p>
            </div>

            <select
              aria-label="Filter health checks by status"
              value={filter}
              onChange={(event) =>
                setFilter(
                  event.target.value as HistoryFilter,
                )
              }
              className="rounded-lg border border-sentinel-border bg-sentinel-elevated px-3 py-2 text-sm outline-none focus:border-sentinel-primary"
            >
              <option value="all">All statuses</option>
              <option value="UP">Operational</option>
              <option value="DEGRADED">Degraded</option>
              <option value="DOWN">Down</option>
            </select>

          </div>

          {isLoading ? (
            <p className="py-10 text-center text-sm text-sentinel-muted">
              Loading health checks...
            </p>
          ) : filteredChecks.length === 0 ? (
            <p className="py-10 text-center text-sm text-sentinel-muted">
              No matching health checks found.
            </p>
          ) : (
            <div className="max-h-[350px] overflow-auto">

              <table className="w-full min-w-[650px] text-left text-sm">

                <thead className="sticky top-0 bg-sentinel-elevated text-xs text-sentinel-muted">
                  <tr>
                    {[
                      'Status',
                      'HTTP code',
                      'Latency',
                      'Checked at',
                      'Error message',
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="whitespace-nowrap px-4 py-3 font-medium"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-sentinel-border">

                  {filteredChecks.map((check) => (
                    <tr
                      key={check.id}
                      className="hover:bg-sentinel-elevated/50"
                    >

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[check.status]}`}
                        >
                          {check.status}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {check.statusCode ?? '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {formatLatency(
                          check.responseTimeMs,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs text-sentinel-muted">
                        {formatDate(check.checkedAt)}
                      </td>

                      <td className="max-w-xs break-words px-4 py-3 text-xs text-sentinel-muted">
                        {check.errorMessage || '—'}
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* Configuration */}

        <section className="rounded-xl border border-sentinel-border p-4">

          <h3 className="font-semibold">
            Monitoring configuration
          </h3>

          <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">

            <div>
              <dt className="text-xs text-sentinel-muted">
                Monitor ID
              </dt>
              <dd className="mt-1 break-all font-mono text-xs">
                {monitor.id}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-sentinel-muted">
                Monitoring enabled
              </dt>
              <dd className="mt-1">
                {monitor.isActive ? 'Yes' : 'No'}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-sentinel-muted">
                Created
              </dt>
              <dd className="mt-1">
                {formatDate(monitor.createdAt)}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-sentinel-muted">
                Last checked
              </dt>
              <dd className="mt-1">
                {latestCheck
                  ? formatDate(latestCheck.checkedAt)
                  : 'No checks yet'}
              </dd>
            </div>

          </dl>

        </section>

      </div>

      <div className="flex justify-end border-t border-sentinel-border p-4">

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-sentinel-border px-5 py-2 text-sm font-medium hover:bg-sentinel-elevated"
        >
          Close
        </button>

      </div>

    </dialog>
  );
}
