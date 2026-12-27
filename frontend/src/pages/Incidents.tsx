import { useState } from 'react';

import {
  AlertTriangle,
  Activity,
  ShieldCheck,
  Clock3,
  Search,
  RefreshCw,
  Eye,
} from 'lucide-react';

import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';

import {
  IncidentDetailsDialog,
} from '../components/incidents/IncidentDetailsDialog';

import {
  useIncidents,
} from '../hooks/useIncidents';

import {
  formatDuration,
} from '../utils/formatters';

import type {
  Incident,
  IncidentStatus,
} from '../types/incident.types';

type StatusFilter = 'all' | IncidentStatus;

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
  timestamp: string | null,
): string {
  return timestamp
    ? new Date(timestamp).toLocaleString()
    : '—';
}

const selectClass =
  'rounded-lg border border-sentinel-border bg-sentinel-elevated px-3 py-2.5 text-sm outline-none focus:border-sentinel-primary';

export default function Incidents() {
  const [search, setSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all');

  const [severityFilter, setSeverityFilter] =
    useState('all');

  const [serviceFilter, setServiceFilter] =
    useState('all');

  const [selectedIncidentId, setSelectedIncidentId] =
    useState<string | null>(null);

  const {
    incidents,
    summary,
    isLoading,
    isSummaryLoading,
    isFetching,
    historyError,
    summaryError,
    refresh,
  } = useIncidents();

  const normalizedSearch =
    search.trim().toLowerCase();

  const severities = Array.from(
    new Set(
      incidents.map(
        (incident) => incident.severity,
      ),
    ),
  ).sort();

  const services = Array.from(
    new Map(
      incidents.map((incident) => [
        incident.monitorId,
        incident.monitor?.name ??
          incident.monitorId,
      ]),
    ).entries(),
  ).sort((a, b) => a[1].localeCompare(b[1]));

  const filteredIncidents = incidents.filter(
    (incident) => {
      const searchableText = [
        incident.title,
        incident.description,
        incident.monitor?.name,
        incident.severity,
        incident.id,
      ].join(' ').toLowerCase();

      return (
        searchableText.includes(normalizedSearch) &&

        (
          statusFilter === 'all' ||
          incident.status === statusFilter
        ) &&

        (
          severityFilter === 'all' ||
          incident.severity === severityFilter
        ) &&

        (
          serviceFilter === 'all' ||
          incident.monitorId === serviceFilter
        )
      );
    },
  );

  const selectedIncident = incidents.find(
    (incident) =>
      incident.id === selectedIncidentId,
  );

  const activeCount = summary?.activeIncidents;

  const mttr =
    summary?.meanTimeToRecoverySeconds;

  return (
    <div>

      <PageHeader
        eyebrow="Reliability"
        title="Incident management"
        description="Investigate service disruptions, track automated recovery and review historical incidents."
        action={
          <div className="flex flex-wrap items-center gap-3">

            <StatusBadge
              label={
                activeCount == null
                  ? 'Status unavailable'
                  : activeCount > 0
                    ? `${activeCount} active incidents`
                    : 'No active incidents'
              }
              variant={
                activeCount == null
                  ? 'neutral'
                  : activeCount > 0
                    ? 'danger'
                    : 'success'
              }
              pulse={(activeCount ?? 0) > 0}
            />

            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refresh()}
              className="inline-flex items-center gap-2 rounded-lg border border-sentinel-border px-4 py-2.5 text-sm hover:bg-sentinel-elevated disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  isFetching
                    ? 'motion-safe:animate-spin'
                    : ''
                }
              />
              Refresh
            </button>

          </div>
        }
      />

      <div className="space-y-6">

        {/* Incident metrics */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            label="Total incidents"
            value={summary?.totalIncidents ?? '—'}
            description="All recorded service incidents"
            icon={AlertTriangle}
            loading={isSummaryLoading}
          />

          <MetricCard
            label="Active incidents"
            value={activeCount ?? '—'}
            description="Incidents awaiting recovery"
            icon={Activity}
            loading={isSummaryLoading}
            status={
              activeCount == null
                ? undefined
                : {
                    label:
                      activeCount > 0
                        ? 'Attention required'
                        : 'Clear',
                    variant:
                      activeCount > 0
                        ? 'danger'
                        : 'success',
                  }
            }
          />

          <MetricCard
            label="Resolved incidents"
            value={summary?.resolvedIncidents ?? '—'}
            description="Successfully recovered incidents"
            icon={ShieldCheck}
            loading={isSummaryLoading}
          />

          <MetricCard
            label="Mean time to recovery"
            value={
              mttr == null
                ? '—'
                : formatDuration(Math.round(mttr))
            }
            description="Average recovery time for resolved incidents"
            icon={Clock3}
            loading={isSummaryLoading}
          />

        </div>

        {/* Error state */}

        {(historyError || summaryError) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4"
          >

            <div className="flex items-center gap-3">

              <AlertTriangle
                size={20}
                className="text-yellow-400"
              />

              <div>
                <p className="text-sm font-medium text-yellow-400">
                  Unable to refresh some incident data
                </p>

                <p className="mt-1 text-xs text-sentinel-muted">
                  Previously loaded information may be displayed.
                </p>
              </div>

            </div>

            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refresh()}
              className="rounded-lg border border-sentinel-border px-3 py-2 text-xs disabled:opacity-50"
            >
              Retry
            </button>

          </div>
        )}

        {/* Incident history */}

        <Panel
          title="Incident history"
          description="Review detected disruptions and service recovery events."
          icon={AlertTriangle}
          action={
            <StatusBadge
              label={
                historyError
                  ? 'Data unavailable'
                  : isFetching
                    ? 'Synchronising'
                    : 'Data loaded'
              }
              variant={
                historyError
                  ? 'warning'
                  : isFetching
                    ? 'info'
                    : 'success'
              }
              pulse={isFetching}
            />
          }
        >

          {/* Filters */}

          <div className="mb-5 flex flex-wrap items-center gap-3">

            <div className="relative min-w-[220px] flex-1">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-sentinel-muted"
              />

              <input
                type="search"
                aria-label="Search incidents"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search incidents..."
                className="w-full rounded-lg border border-sentinel-border bg-sentinel-elevated py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-sentinel-muted focus:border-sentinel-primary"
              />

            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter,
                )
              }
              className={selectClass}
            >
              <option value="all">
                All statuses
              </option>

              <option value="OPEN">
                Open
              </option>

              <option value="RESOLVED">
                Resolved
              </option>
            </select>

            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(event) =>
                setSeverityFilter(event.target.value)
              }
              className={selectClass}
            >
              <option value="all">
                All severities
              </option>

              {severities.map((severity) => (
                <option
                  key={severity}
                  value={severity}
                >
                  {severity}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by service"
              value={serviceFilter}
              onChange={(event) =>
                setServiceFilter(event.target.value)
              }
              className={selectClass}
            >
              <option value="all">
                All services
              </option>

              {services.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

          </div>

          <div className="mb-4 flex items-center justify-between gap-3">

            <p className="text-xs text-sentinel-muted">
              Showing {filteredIncidents.length} of{' '}
              {incidents.length} loaded incidents
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setSeverityFilter('all');
                setServiceFilter('all');
              }}
              className="text-xs text-sentinel-primary hover:underline"
            >
              Clear filters
            </button>

          </div>

          {/* Loading state */}

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 rounded-lg bg-sentinel-elevated motion-safe:animate-pulse"
                />
              ))}
            </div>
          ) : historyError && incidents.length === 0 ? (
            <p className="py-16 text-center text-sm text-sentinel-muted">
              Incident history could not be loaded.
            </p>
          ) : filteredIncidents.length === 0 ? (

            <div className="flex flex-col items-center justify-center py-16 text-center">

              <ShieldCheck
                size={38}
                className="mb-4 text-sentinel-success"
              />

              <h3 className="font-medium">
                {incidents.length === 0
                  ? 'No incidents recorded'
                  : 'No matching incidents'}
              </h3>

              <p className="mt-2 text-sm text-sentinel-muted">
                {incidents.length === 0
                  ? 'Detected service disruptions will appear here.'
                  : 'Try changing your search or filters.'}
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto rounded-lg border border-sentinel-border">

              <table className="w-full min-w-[1050px] text-left text-sm">

                <thead className="border-b border-sentinel-border bg-sentinel-elevated text-xs text-sentinel-muted">

                  <tr>
                    {[
                      'Incident',
                      'Status',
                      'Severity',
                      'Detected',
                      'Resolved',
                      'Duration',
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

                  {filteredIncidents.map((incident) => {
                    const isResolved =
                      incident.status === 'RESOLVED';

                    return (
                      <tr
                        key={incident.id}
                        className="transition-colors hover:bg-sentinel-elevated/50"
                      >

                        <td className="px-4 py-5">

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedIncidentId(
                                incident.id,
                              )
                            }
                            className="text-left font-medium hover:text-sentinel-primary"
                          >
                            {incident.title}
                          </button>

                          <p className="mt-1 text-xs text-sentinel-muted">
                            {incident.monitor?.name ??
                              'Unknown monitor'}
                          </p>

                        </td>

                        <td className="px-4 py-5">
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
                        </td>

                        <td className="px-4 py-5">
                          <StatusBadge
                            label={incident.severity}
                            variant={
                              ['HIGH', 'CRITICAL'].includes(
                                incident.severity,
                              )
                                ? 'danger'
                                : 'warning'
                            }
                          />
                        </td>

                        <td className="whitespace-nowrap px-4 py-5 text-xs text-sentinel-muted">
                          {formatTimestamp(
                            incident.startedAt,
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-5 text-xs text-sentinel-muted">
                          {formatTimestamp(
                            incident.resolvedAt,
                          )}
                        </td>

                        <td
                          className={`whitespace-nowrap px-4 py-5 text-xs font-medium ${
                            isResolved
                              ? 'text-sentinel-success'
                              : 'text-sentinel-warning'
                          }`}
                        >
                          {getRecoveryDuration(
                            incident,
                          )}
                        </td>

                        <td className="px-4 py-5">

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedIncidentId(
                                incident.id,
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-sentinel-primary/20 bg-sentinel-primary/5 px-3 py-2 text-xs font-medium text-sentinel-primary hover:bg-sentinel-primary/10"
                          >
                            <Eye size={14} />
                            Details
                          </button>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          )}

        </Panel>

        {/* Incident engine explanation */}

        <div className="rounded-xl border border-sentinel-border bg-sentinel-surface p-5">

          <h3 className="flex items-center gap-2 text-sm font-semibold">

            <Activity
              size={17}
              className="text-sentinel-primary"
            />

            Automated incident lifecycle

          </h3>

          <p className="mt-3 text-sm leading-relaxed text-sentinel-muted">
            Sentinel automatically detects service
            disruptions using consecutive failed health
            checks. Incidents remain open until the
            monitoring engine confirms service recovery.
            Incident history and recovery metrics are
            updated automatically.
          </p>

        </div>

      </div>

      {selectedIncident && (
        <IncidentDetailsDialog
          key={selectedIncident.id}
          incident={selectedIncident}
          onClose={() =>
            setSelectedIncidentId(null)
          }
        />
      )}

    </div>
  );
}
