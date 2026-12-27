import {
  Activity,
  Server,
  Pause,
  Play,
  Eye,
} from 'lucide-react';

import { MonitorStatusBadge } from './MonitorStatusBadge';

import type { useMonitorManagement } from '../../hooks/useMonitorManagement';

import type { Monitor } from '../../types/monitor.types';

type MonitorRow =
  ReturnType<typeof useMonitorManagement>['monitors'][number];

interface MonitorTableProps {
  monitors: MonitorRow[];
  isLoading: boolean;
  isMutating: boolean;
  onToggle: (monitor: Monitor) => void;
  onViewDetails: (monitorId: string) => void;
}

function formatLatency(value?: number | null) {
  if (value == null) return '—';

  return `${Math.round(value).toLocaleString()} ms`;
}

function formatAvailability(value?: number | null) {
  if (value == null) return '—';

  return `${Number(value.toFixed(2))}%`;
}

function formatLastChecked(value?: string) {
  if (!value) return 'No checks yet';

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return 'Unknown';
  }

  return date.toLocaleTimeString();
}

export function MonitorTable({
  monitors,
  isLoading,
  isMutating,
  onToggle,
  onViewDetails,
}: MonitorTableProps) {
  if (isLoading) {
    return (
      <div role="status" className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-lg bg-sentinel-elevated"
          />
        ))}

        <p className="text-center text-sm text-sentinel-muted">
          Loading monitors...
        </p>
      </div>
    );
  }

  if (monitors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">

        <Activity
          size={36}
          className="mb-4 text-sentinel-muted"
        />

        <h3 className="font-medium">
          No monitors found
        </h3>

        <p className="mt-2 text-sm text-sentinel-muted">
          Try changing your search or status filter.
        </p>

      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-sentinel-border">

      <table className="w-full min-w-[1050px] text-left text-sm">

        <thead className="border-b border-sentinel-border bg-sentinel-elevated text-xs text-sentinel-muted">

          <tr>
            {[
              'Service',
              'Status',
              'Availability (24h)',
              'Latest latency',
              'Interval',
              'Last checked',
              'Actions',
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="whitespace-nowrap px-4 py-4 font-medium"
              >
                {heading}
              </th>
            ))}
          </tr>

        </thead>

        <tbody className="divide-y divide-sentinel-border">

          {monitors.map((row) => {
            const {
              monitor,
              analytics,
              latestCheck,
              displayStatus,
            } = row;

            return (
              <tr
                key={monitor.id}
                className="transition-colors hover:bg-sentinel-elevated/50"
              >

                <td className="px-4 py-5">

                  <button
                    type="button"
                    onClick={() =>
                      onViewDetails(monitor.id)
                    }
                    className="flex items-center gap-3 text-left hover:text-sentinel-primary"
                  >

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sentinel-primary/10">

                      <Server
                        size={19}
                        className="text-sentinel-primary"
                      />

                    </div>

                    <div>
                      <p className="whitespace-nowrap font-medium">
                        {monitor.name}
                      </p>

                      <p className="mt-1 text-xs text-sentinel-muted">
                        {monitor.targetKey}
                      </p>
                    </div>

                  </button>

                </td>

                <td className="px-4 py-5">
                  <MonitorStatusBadge
                    status={displayStatus}
                  />
                </td>

                <td className="px-4 py-5 font-medium">
                  {formatAvailability(
                    analytics?.availabilityPercentage,
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-5">

                  {formatLatency(
                    latestCheck?.responseTimeMs,
                  )}

                  {latestCheck?.statusCode != null && (
                    <p className="mt-1 text-xs text-sentinel-muted">
                      HTTP {latestCheck.statusCode}
                    </p>
                  )}

                </td>

                <td className="whitespace-nowrap px-4 py-5 text-sentinel-muted">
                  {monitor.intervalSeconds}s
                </td>

                <td className="whitespace-nowrap px-4 py-5 text-xs text-sentinel-muted">
                  {formatLastChecked(
                    latestCheck?.checkedAt,
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-5">

                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      aria-label={`View details for ${monitor.name}`}
                      onClick={() =>
                        onViewDetails(monitor.id)
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-sentinel-primary/20 bg-sentinel-primary/5 px-3 py-2 text-xs font-medium text-sentinel-primary hover:bg-sentinel-primary/10"
                    >
                      <Eye size={14} />
                      Details
                    </button>

                    <button
                      type="button"
                      disabled={isMutating}
                      aria-label={`${monitor.isActive ? 'Pause' : 'Resume'} ${monitor.name}`}
                      onClick={() => onToggle(monitor)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        monitor.isActive
                          ? 'border-yellow-500/20 bg-yellow-500/5 text-yellow-400 hover:bg-yellow-500/10'
                          : 'border-green-500/20 bg-green-500/5 text-green-400 hover:bg-green-500/10'
                      }`}
                    >

                      {monitor.isActive ? (
                        <Pause size={14} />
                      ) : (
                        <Play size={14} />
                      )}

                      {monitor.isActive
                        ? 'Pause'
                        : 'Resume'}

                    </button>

                  </div>

                </td>

              </tr>
            );
          })}

        </tbody>

      </table>

    </div>
  );
}
