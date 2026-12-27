import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import { Panel } from '../ui/Panel';

import { StatusBadge } from '../ui/StatusBadge';

import {
  useRecentIncidents,
} from '../../hooks/useRecentIncidents';

import {
  formatDuration,
} from '../../utils/formatters';

import type {
  Incident,
} from '../../types/incident.types';

function getRecoveryDuration(
  incident: Incident,
): string {
  if (!incident.resolvedAt) {
    return 'Ongoing';
  }

  const seconds = Math.max(
    0,
    Math.round(
      (
        new Date(incident.resolvedAt).getTime() -
        new Date(incident.startedAt).getTime()
      ) / 1000,
    ),
  );

  return formatDuration(seconds);
}

function formatTimestamp(
  timestamp: string,
): string {
  return new Date(timestamp).toLocaleString(
    [],
    {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    },
  );
}

export function RecentIncidentsPanel() {
  const {
    incidents,
    activeCount,
    totalCount,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useRecentIncidents();

  return (
    <Panel
      title="Recent incidents"
      description="Latest detected and resolved incidents"
      icon={AlertTriangle}
      action={
        !isPending && !isError ? (
          <StatusBadge
            label={`${activeCount} active`}
            variant={
              activeCount > 0
                ? 'danger'
                : 'success'
            }
            pulse={activeCount > 0}
          />
        ) : undefined
      }
    >
      {isPending && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 rounded-xl border border-sentinel-border bg-sentinel-elevated motion-safe:animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
        >
          <p className="text-sm text-amber-400">
            Unable to refresh incident history.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="mt-3 flex items-center gap-2 text-xs text-sentinel-primary disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {!isPending &&
        !isError &&
        incidents.length === 0 && (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
            <ShieldCheck
              size={38}
              className="text-sentinel-success"
            />

            <p className="text-sm font-medium">
              No incidents recorded
            </p>

            <p className="text-xs text-sentinel-muted">
              Detected incidents will appear here.
            </p>
          </div>
        )}

      <div className="space-y-3">
        {incidents.map((incident) => {
          const isResolved =
            incident.status === 'RESOLVED';

          return (
            <article
              key={incident.id}
              className="rounded-xl border border-sentinel-border bg-sentinel-bg/40 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">
                    {incident.title}
                  </h3>

                  <p className="mt-1 text-xs text-sentinel-muted">
                    {incident.monitor?.name ??
                      'Unknown monitor'}
                  </p>
                </div>

                <StatusBadge
                  label={
                    isResolved
                      ? 'Resolved'
                      : 'Open'
                  }
                  variant={
                    isResolved
                      ? 'success'
                      : 'danger'
                  }
                  pulse={!isResolved}
                />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-sentinel-muted">
                {incident.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={`${incident.severity} severity`}
                  variant={
                    incident.severity === 'HIGH' ||
                    incident.severity === 'CRITICAL'
                      ? 'danger'
                      : 'warning'
                  }
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-sentinel-border pt-3">
                <div>
                  <p className="text-xs text-sentinel-muted">
                    Detected
                  </p>

                  <p className="mt-1 text-xs font-medium">
                    {formatTimestamp(
                      incident.startedAt,
                    )}
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-1 text-xs text-sentinel-muted">
                    <Clock3 size={12} />

                    Recovery duration
                  </p>

                  <p
                    className={`mt-1 text-xs font-medium ${
                      isResolved
                        ? 'text-sentinel-success'
                        : 'text-sentinel-warning'
                    }`}
                  >
                    {getRecoveryDuration(
                      incident,
                    )}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!isPending && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sentinel-border pt-4">
          <p className="text-xs text-sentinel-muted">
            Showing {incidents.length} of{' '}
            {totalCount} incidents
          </p>

          <Link
            to="/incidents"
            className="flex items-center gap-2 text-xs font-medium text-sentinel-primary hover:underline"
          >
            View all incidents

            <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </Panel>
  );
}