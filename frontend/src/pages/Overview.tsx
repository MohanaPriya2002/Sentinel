import {
  Activity,
  Server,
  AlertTriangle,
  Clock3,
  RefreshCw,
} from 'lucide-react';

import {
  PageHeader,
} from '../components/ui/PageHeader';

import {
  MetricCard,
} from '../components/ui/MetricCard';

import {
  useOverview,
} from '../hooks/useOverview';

import {
  EMPTY_VALUE,
  formatPercentage,
  formatDuration,
} from '../utils/formatters';

import {
  ServiceHealthPanel,
} from '../components/dashboard/ServiceHealthPanel';

import {
  useQueryClient,
} from '@tanstack/react-query';

import {
  PerformancePanel,
} from '../components/dashboard/PerformancePanel';

import {
  RecentIncidentsPanel,
} from '../components/dashboard/RecentIncidentsPanel';

import {
  LiveActivityPanel,
} from '../components/dashboard/LiveActivityPanel';

export default function Overview() {
  const { analytics, incidents } = useOverview();

  const queryClient = useQueryClient();

  const overview = analytics.data;
  const incidentSummary = incidents.data;

  const isFetching =
    analytics.isFetching || incidents.isFetching;

  const hasError =
    analytics.isError || incidents.isError;

  const lastUpdated = Math.max(
    analytics.dataUpdatedAt,
    incidents.dataUpdatedAt,
  );

  function refreshDashboard() {
  void Promise.all([
    queryClient.invalidateQueries({
      queryKey: ['analytics'],
    }),

    queryClient.invalidateQueries({
      queryKey: ['incidents'],
    }),

    queryClient.invalidateQueries({
      queryKey: ['monitors'],
    }),
  ]);
}

  return (
    <>
      <PageHeader
        eyebrow="Operations centre"
        title="Operational overview"
        description="Monitor service availability, performance and incident recovery from a unified workspace."
      />

      {/* Dashboard controls */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2 text-xs text-sentinel-muted">

          <span
            className={`h-2 w-2 rounded-full ${
              hasError
                ? 'bg-amber-400'
                : lastUpdated
                  ? 'bg-emerald-500'
                  : 'bg-slate-500'
            }`}
          />

          {hasError
            ? 'Data refresh failed'
            : lastUpdated
              ? `Last updated: ${new Date(
                  lastUpdated,
                ).toLocaleTimeString()}`
              : 'Connecting to analytics...'}

        </div>

        <button
          type="button"
          onClick={refreshDashboard}
          disabled={isFetching}
          className="flex items-center gap-2 rounded-lg border border-sentinel-border bg-sentinel-surface px-4 py-2 text-sm transition-colors hover:border-sentinel-primary/40 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              isFetching
                ? 'motion-safe:animate-spin'
                : ''
            }
          />

          Refresh dashboard

        </button>

      </div>

      {/* API error state */}

      {hasError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
        >
          <AlertTriangle
            size={20}
            className="mt-0.5 shrink-0 text-amber-400"
          />

          <div>
            <p className="text-sm font-medium text-amber-400">
              Some dashboard data could not be refreshed
            </p>

            <p className="mt-1 text-xs text-sentinel-muted">
              Previously loaded values may be outdated.
              Sentinel will retry automatically.
            </p>
          </div>

        </div>
      )}

      {/* Operational metrics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">

        <MetricCard
          label="Monitored services"
          value={
            overview?.totalServices ?? EMPTY_VALUE
          }
          icon={Server}
          description={
            overview
              ? `${overview.activeServices} active service monitors`
              : 'Registered service monitors'
          }
          loading={analytics.isPending}
        />

        <MetricCard
          label="Active incidents"
          value={
            incidentSummary?.activeIncidents ??
            EMPTY_VALUE
          }
          icon={AlertTriangle}
          description={
            incidentSummary
              ? incidentSummary.activeIncidents === 0
                ? 'No ongoing incidents'
                : 'Incidents requiring attention'
              : 'Incident data unavailable'
          }
          loading={incidents.isPending}
        />

        <MetricCard
          label="Availability"
          value={formatPercentage(
            overview?.availabilityPercentage,
          )}
          icon={Activity}
          description={
            overview
              ? `Reporting window: ${overview.window}`
              : 'Recorded service availability'
          }
          loading={analytics.isPending}
        />

        <MetricCard
          label="Mean recovery time"
          value={formatDuration(
            incidentSummary?.meanTimeToRecoverySeconds,
          )}
          icon={Clock3}
          description={
            incidentSummary
              ? `${incidentSummary.resolvedIncidents} resolved incidents`
              : 'Average incident recovery duration'
          }
          loading={incidents.isPending}
        />

      </div>

      {/* Performance and service health */}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-3">

        <PerformancePanel />

        <ServiceHealthPanel />

      </div>

      {/* Incident and event panels */}


<div className="mt-6 grid items-start gap-6 xl:grid-cols-2">

  <RecentIncidentsPanel />

  <LiveActivityPanel />

</div>
    </>
  );
}