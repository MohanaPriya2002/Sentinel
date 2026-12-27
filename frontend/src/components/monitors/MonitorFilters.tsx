import {
  Search,
  RefreshCw,
} from 'lucide-react';

import type {
  MonitorDisplayStatus,
} from '../../types/monitor.types';

export type MonitorStatusFilter =
  | 'all'
  | MonitorDisplayStatus;

interface MonitorFiltersProps {
  search: string;

  status: MonitorStatusFilter;

  onSearchChange: (value: string) => void;

  onStatusChange: (
    value: MonitorStatusFilter,
  ) => void;

  onRefresh: () => void;

  isFetching: boolean;

  visibleCount: number;

  totalCount: number;
}

export function MonitorFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onRefresh,
  isFetching,
  visibleCount,
  totalCount,
}: MonitorFiltersProps) {
  return (
    <div className="mb-5 space-y-4">

      <div className="flex flex-wrap items-center gap-3">

        <div className="relative min-w-[200px] flex-1">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-sentinel-muted"
          />

          <input
            type="search"
            aria-label="Search monitors"
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search by service name or target..."
            className="w-full rounded-lg border border-sentinel-border bg-sentinel-elevated py-2.5 pl-10 pr-4 text-sm outline-none focus:border-sentinel-primary"
          />

        </div>

        <select
          aria-label="Filter monitor status"
          value={status}
          onChange={(event) =>
            onStatusChange(
              event.target.value as MonitorStatusFilter,
            )
          }
          className="rounded-lg border border-sentinel-border bg-sentinel-elevated px-4 py-2.5 text-sm outline-none focus:border-sentinel-primary"
        >
          <option value="all">
            All statuses
          </option>

          <option value="operational">
            Operational
          </option>

          <option value="degraded">
            Degraded
          </option>

          <option value="down">
            Down
          </option>

          <option value="paused">
            Paused
          </option>

          <option value="unknown">
            Unknown
          </option>
        </select>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-lg border border-sentinel-border px-4 py-2.5 text-sm hover:bg-sentinel-elevated disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              isFetching
                ? 'animate-spin'
                : ''
            }
          />

          Refresh
        </button>

      </div>

      <p className="text-xs text-sentinel-muted">
        Showing {visibleCount} of {totalCount} monitors
      </p>

    </div>
  );
}