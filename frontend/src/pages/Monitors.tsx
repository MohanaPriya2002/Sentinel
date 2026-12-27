import { useState } from 'react';

import {
  Activity,
  AlertTriangle,
  RefreshCw,
  Plus,
} from 'lucide-react';

import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';

import { MonitorSummary } from '../components/monitors/MonitorSummary';
import { MonitorFilters } from '../components/monitors/MonitorFilters';
import { MonitorTable } from '../components/monitors/MonitorTable';

import { CreateMonitorDialog } from '../components/monitors/CreateMonitorDialog';
import { ToggleMonitorDialog } from '../components/monitors/ToggleMonitorDialog';
import { MonitorDetailsDialog } from '../components/monitors/MonitorDetailsDialog';

import type { MonitorStatusFilter } from '../components/monitors/MonitorFilters';
import type { Monitor } from '../types/monitor.types';

import {
  useMonitorManagement,
  getMonitorErrorMessage,
} from '../hooks/useMonitorManagement';

export default function Monitors() {
  const [search, setSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<MonitorStatusFilter>('all');

  const [isCreateOpen, setIsCreateOpen] =
    useState(false);

  const [selectedMonitor, setSelectedMonitor] =
    useState<Monitor | null>(null);

  const [detailsMonitorId, setDetailsMonitorId] =
    useState<string | null>(null);

  const [notification, setNotification] =
    useState<string | null>(null);

  const {
    monitors,
    summary,
    isLoading,
    isFetching,
    hasError,
    monitorsError,
    refresh,
    createMutation,
    toggleMutation,
  } = useMonitorManagement();

  const isMutating =
    createMutation.isPending ||
    toggleMutation.isPending;

  const normalizedSearch =
    search.trim().toLowerCase();

  const filteredMonitors = monitors.filter(
    ({ monitor, displayStatus }) => {
      const matchesSearch =
        monitor.name
          .toLowerCase()
          .includes(normalizedSearch) ||
        monitor.targetKey
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === 'all' ||
        displayStatus === statusFilter;

      return matchesSearch && matchesStatus;
    },
  );

  const detailsRow = monitors.find(
    ({ monitor }) =>
      monitor.id === detailsMonitorId,
  );

  return (
    <div>

      <PageHeader
        eyebrow="Monitoring"
        title="Service monitors"
        description="Manage monitored services, inspect current health and review monitoring configurations."
        action={
          <div className="flex flex-wrap items-center gap-3">

            <StatusBadge
              label={
                isLoading || monitorsError
                  ? 'Monitor status unavailable'
                  : `${summary.active} active monitors`
              }
              variant={
                isLoading || monitorsError
                  ? 'neutral'
                  : 'info'
              }
            />

            <button
              type="button"
              disabled={
                isLoading ||
                monitorsError ||
                isMutating
              }
              onClick={() => {
                createMutation.reset();
                setNotification(null);
                setIsCreateOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-sentinel-primary px-4 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              Create monitor
            </button>

          </div>
        }
      />

      <div className="space-y-6">

        {notification && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4"
          >

            <p className="text-sm font-medium text-green-400">
              {notification}
            </p>

            <button
              type="button"
              onClick={() => setNotification(null)}
              className="text-xs text-sentinel-muted hover:text-slate-100"
            >
              Dismiss
            </button>

          </div>
        )}

        <MonitorSummary
          summary={summary}
          isLoading={isLoading || monitorsError}
        />

        {hasError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sentinel-warning/20 bg-sentinel-warning/5 p-4"
          >

            <div className="flex items-start gap-3">

              <AlertTriangle
                size={20}
                className="shrink-0 text-sentinel-warning"
              />

              <div>

                <p className="text-sm font-medium text-sentinel-warning">
                  {monitorsError
                    ? 'Unable to retrieve monitors'
                    : 'Some monitoring data is unavailable'}
                </p>

                <p className="mt-1 text-xs text-sentinel-muted">
                  Check the Sentinel API connection and try refreshing.
                </p>

              </div>

            </div>

            <button
              type="button"
              disabled={isFetching}
              onClick={() => {
                void refresh();
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-sentinel-border px-3 py-2 text-xs disabled:opacity-50"
            >
              <RefreshCw size={14} />
              Retry
            </button>

          </div>
        )}

        <Panel
          title="Registered monitors"
          description="Live service health and monitoring configurations."
          icon={Activity}
          action={
            <StatusBadge
              label={
                isFetching
                  ? 'Synchronising'
                  : monitorsError
                    ? 'Unavailable'
                    : hasError
                      ? 'Partial data'
                      : 'Data loaded'
              }
              variant={
                hasError
                  ? 'warning'
                  : isFetching
                    ? 'info'
                    : 'success'
              }
              pulse={isFetching}
            />
          }
        >

          <MonitorFilters
            search={search}
            status={statusFilter}
            onSearchChange={setSearch}
            onStatusChange={setStatusFilter}
            onRefresh={() => {
              void refresh();
            }}
            isFetching={isFetching}
            visibleCount={filteredMonitors.length}
            totalCount={monitors.length}
          />

          {monitorsError && monitors.length === 0 ? (
            <p className="py-12 text-center text-sm text-sentinel-muted">
              Monitor data could not be loaded.
            </p>
          ) : (
            <MonitorTable
              monitors={filteredMonitors}
              isLoading={isLoading}
              isMutating={isMutating}
              onViewDetails={setDetailsMonitorId}
              onToggle={(monitor) => {
                toggleMutation.reset();
                setNotification(null);
                setSelectedMonitor(monitor);
              }}
            />
          )}

        </Panel>

        <div className="rounded-xl border border-sentinel-border bg-sentinel-surface p-5">

          <h3 className="text-sm font-semibold">
            Monitoring information
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-sentinel-muted">
            Sentinel continuously evaluates registered
            services through its asynchronous monitoring
            agent. Service states are derived from the
            latest recorded health checks, while
            availability is calculated from recorded
            checks within the last 24 hours.
          </p>

          <p className="mt-2 text-xs leading-relaxed text-sentinel-muted">
            Monitors with missing or stale health checks
            are classified as unknown rather than
            operational.
          </p>

        </div>

      </div>

      {detailsRow && (
        <MonitorDetailsDialog
          key={detailsRow.monitor.id}
          row={detailsRow}
          onClose={() => setDetailsMonitorId(null)}
        />
      )}

      {isCreateOpen && (
        <CreateMonitorDialog
          monitors={monitors.map(
            ({ monitor }) => monitor,
          )}
          isPending={createMutation.isPending}
          error={
            createMutation.isError
              ? getMonitorErrorMessage(
                  createMutation.error,
                )
              : null
          }
          onClose={() => {
            if (!createMutation.isPending) {
              setIsCreateOpen(false);
              createMutation.reset();
            }
          }}
          onSubmit={(payload) => {
            if (createMutation.isPending) return;

            createMutation.mutate(payload, {
              onSuccess: (monitor) => {
                setNotification(
                  `${monitor.name} created successfully.`,
                );

                setIsCreateOpen(false);
              },
            });
          }}
        />
      )}

      {selectedMonitor && (
        <ToggleMonitorDialog
          monitor={selectedMonitor}
          isPending={toggleMutation.isPending}
          error={
            toggleMutation.isError
              ? getMonitorErrorMessage(
                  toggleMutation.error,
                )
              : null
          }
          onClose={() => {
            if (!toggleMutation.isPending) {
              setSelectedMonitor(null);
              toggleMutation.reset();
            }
          }}
          onConfirm={() => {
            if (toggleMutation.isPending) return;

            toggleMutation.mutate(
              selectedMonitor.id,
              {
                onSuccess: (monitor) => {
                  setNotification(
                    `${monitor.name} monitoring ${
                      monitor.isActive
                        ? 'resumed'
                        : 'paused'
                    } successfully.`,
                  );

                  setSelectedMonitor(null);
                },
              },
            );
          }}
        />
      )}

    </div>
  );
}
