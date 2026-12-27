import { useEffect, useState } from 'react';

import {
  Activity,
  ShieldCheck,
  AlertTriangle,
  Clock3,
  ChartNoAxesCombined,
  RefreshCw,
  Server,
} from 'lucide-react';

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';

import {
  PerformancePanel,
} from '../components/dashboard/PerformancePanel';

import {
  getServiceAnalytics,
} from '../api/analytics.api';

import {
  useOverview,
} from '../hooks/useOverview';

import {
  serviceHealthQueryKeys,
} from '../hooks/useServiceHealth';

import {
  socket,
  SOCKET_EVENTS,
} from '../lib/socket';

import type {
  ServiceAnalytics,
} from '../types/analytics.types';

function formatPercentage(
  value?: number | null,
): string {
  return value == null
    ? '—'
    : `${Number(value.toFixed(2))}%`;
}

function formatLatency(
  value?: number | null,
): string {
  return value == null
    ? '—'
    : `${Math.round(value).toLocaleString()} ms`;
}

function formatNumber(
  value?: number | null,
): string {
  return value == null
    ? '—'
    : value.toLocaleString();
}

function AvailabilityBar({
  service,
}: {
  service: ServiceAnalytics;
}) {
  const availability =
    service.availabilityPercentage;

  const width =
    availability == null
      ? 0
      : Math.max(0, Math.min(100, availability));

  const color =
    availability == null
      ? 'bg-slate-500'
      : availability >= 99
        ? 'bg-sentinel-success'
        : availability >= 95
          ? 'bg-sentinel-warning'
          : 'bg-sentinel-danger';

  return (
    <div className="rounded-xl border border-sentinel-border bg-sentinel-elevated/40 p-4">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-lg bg-sentinel-primary/10 p-2.5">
            <Server
              size={18}
              className="text-sentinel-primary"
            />
          </div>

          <div>
            <p className="text-sm font-medium">
              {service.name}
            </p>

            <p className="mt-1 text-xs text-sentinel-muted">
              {formatNumber(service.totalChecks)} checks
            </p>
          </div>

        </div>

        <p className="text-lg font-semibold tabular-nums">
          {formatPercentage(availability)}
        </p>

      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-sentinel-border">

        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${width}%` }}
        />

      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-sentinel-muted">

        <span>
          Failure rate:{' '}
          {formatPercentage(
            service.failureRatePercentage,
          )}
        </span>

        <span>
          Degradation rate:{' '}
          {formatPercentage(
            service.degradationRatePercentage,
          )}
        </span>

      </div>

    </div>
  );
}

function CheckDistribution({
  service,
}: {
  service: ServiceAnalytics;
}) {
  const total = service.totalChecks;

  const segments = [
    {
      label: 'Healthy',
      count: service.healthyChecks,
      color: 'bg-sentinel-success',
    },
    {
      label: 'Degraded',
      count: service.degradedChecks,
      color: 'bg-sentinel-warning',
    },
    {
      label: 'Failed',
      count: service.failedChecks,
      color: 'bg-sentinel-danger',
    },
  ];

  return (
    <div>

      <div className="mb-2 flex items-center justify-between gap-3">

        <p className="text-sm font-medium">
          {service.name}
        </p>

        <span className="text-xs text-sentinel-muted">
          {formatNumber(total)} checks
        </span>

      </div>

      <div className="flex h-3 overflow-hidden rounded-full bg-sentinel-border">

        {segments.map((segment) => (
          <div
            key={segment.label}
            title={`${segment.label}: ${segment.count}`}
            className={`${segment.color} transition-all duration-500`}
            style={{
              width: `${
                total > 0
                  ? (segment.count / total) * 100
                  : 0
              }%`,
            }}
          />
        ))}

      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">

        {segments.map((segment) => (
          <div
            key={segment.label}
            className="flex items-center gap-1.5 text-xs text-sentinel-muted"
          >

            <span
              className={`h-2 w-2 rounded-full ${segment.color}`}
            />

            {segment.label}: {formatNumber(segment.count)}

          </div>
        ))}

      </div>

    </div>
  );
}

export default function Analytics() {
  const queryClient = useQueryClient();

  const [selectedService, setSelectedService] =
    useState('all');

  const { analytics: overview } = useOverview();

  const serviceAnalytics = useQuery({
    queryKey: serviceHealthQueryKeys.analytics,

    queryFn: ({ signal }) =>
      getServiceAnalytics(signal),

    staleTime: 5000,
    refetchInterval: 15000,
    retry: 1,
  });

  useEffect(() => {
    let refreshTimer:
      ReturnType<typeof setTimeout> | undefined;

    function refreshAnalytics() {
      if (refreshTimer !== undefined) return;

      refreshTimer = setTimeout(() => {
        refreshTimer = undefined;

        void queryClient.invalidateQueries({
          queryKey: ['analytics'],
        });
      }, 750);
    }

    socket.on(
      SOCKET_EVENTS.HEALTH_CHECK,
      refreshAnalytics,
    );

    socket.on(
      SOCKET_EVENTS.MONITOR_STATUS,
      refreshAnalytics,
    );

    socket.on(
      SOCKET_EVENTS.ANALYTICS_UPDATED,
      refreshAnalytics,
    );

    socket.on('connect', refreshAnalytics);

    return () => {
      if (refreshTimer !== undefined) {
        clearTimeout(refreshTimer);
      }

      socket.off(
        SOCKET_EVENTS.HEALTH_CHECK,
        refreshAnalytics,
      );

      socket.off(
        SOCKET_EVENTS.MONITOR_STATUS,
        refreshAnalytics,
      );

      socket.off(
        SOCKET_EVENTS.ANALYTICS_UPDATED,
        refreshAnalytics,
      );

      socket.off('connect', refreshAnalytics);
    };
  }, [queryClient]);

  const services =
    serviceAnalytics.data?.services ?? [];

  const filteredServices =
    selectedService === 'all'
      ? services
      : services.filter(
          (service) =>
            service.monitorId === selectedService,
        );

  const reportingWindow =
    serviceAnalytics.data?.window ?? '—';

  const overviewWindow =
    overview.data?.window ?? '—';

  const isFetching =
    overview.isFetching ||
    serviceAnalytics.isFetching;

  const hasError =
    overview.isError ||
    serviceAnalytics.isError;

  async function refresh() {
    await queryClient.invalidateQueries({
      queryKey: ['analytics'],
    });
  }

  return (
    <div>

      <PageHeader
        eyebrow="Performance"
        title="Reliability analytics"
        description="Analyse service availability, response time trends and operational performance."
        action={
          <div className="flex flex-wrap items-center gap-3">

            <StatusBadge
              label={
                hasError
                  ? 'Partial data'
                  : isFetching
                    ? 'Synchronising'
                    : overview.data && serviceAnalytics.data
                      ? 'Data loaded'
                      : 'Waiting for data'
              }
              variant={
                hasError
                  ? 'warning'
                  : isFetching
                    ? 'info'
                    : overview.data && serviceAnalytics.data
                      ? 'success'
                      : 'neutral'
              }
              pulse={isFetching}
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

        {/* System-wide metrics */}

        <div className="flex items-center justify-between gap-3">

          <h2 className="text-sm font-semibold">
            System-wide reliability
          </h2>

          <span className="text-xs text-sentinel-muted">
            Reporting window: {overviewWindow}
          </span>

        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            label="System availability"
            value={formatPercentage(
              overview.data?.availabilityPercentage,
            )}
            description="Availability across recorded checks"
            icon={ShieldCheck}
            loading={overview.isPending}
          />

          <MetricCard
            label="Total health checks"
            value={formatNumber(
              overview.data?.totalChecks,
            )}
            description="Recorded monitoring evaluations"
            icon={Activity}
            loading={overview.isPending}
          />

          <MetricCard
            label="Failed checks"
            value={formatNumber(
              overview.data?.failedChecks,
            )}
            description="Recorded unsuccessful health checks"
            icon={AlertTriangle}
            loading={overview.isPending}
          />

          <MetricCard
            label="Degraded checks"
            value={formatNumber(
              overview.data?.degradedChecks,
            )}
            description="Recorded degraded service responses"
            icon={Clock3}
            loading={overview.isPending}
          />

        </div>

        {/* Error state */}

        {hasError && (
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
                  Some analytics data is unavailable
                </p>

                <p className="mt-1 text-xs text-sentinel-muted">
                  Previously loaded data may be displayed.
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

        {/* Historical latency trends */}

        <PerformancePanel />

        {/* Service reporting controls */}

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="font-semibold">
              Service-level analysis
            </h2>

            <p className="mt-1 text-xs text-sentinel-muted">
              Reporting window: {reportingWindow}.
              Independent of the latency chart filters above.
            </p>

          </div>

          <select
            aria-label="Filter service-level analytics"
            value={selectedService}
            onChange={(event) =>
              setSelectedService(event.target.value)
            }
            className="rounded-lg border border-sentinel-border bg-sentinel-elevated px-4 py-2.5 text-sm outline-none focus:border-sentinel-primary"
          >

            <option value="all">
              All services
            </option>

            {services.map((service) => (
              <option
                key={service.monitorId}
                value={service.monitorId}
              >
                {service.name}
              </option>
            ))}

          </select>

        </div>

        {/* Availability and distribution */}

        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

          <Panel
            title="Service availability"
            description={`Recorded availability · ${reportingWindow}`}
            icon={ShieldCheck}
          >

            {serviceAnalytics.isPending ? (

              <div className="h-64 animate-pulse rounded-xl bg-sentinel-elevated" />

            ) : filteredServices.length === 0 ? (

              <p className="py-16 text-center text-sm text-sentinel-muted">
                No service analytics available.
              </p>

            ) : (

              <div className="space-y-4">

                {filteredServices.map((service) => (
                  <AvailabilityBar
                    key={service.monitorId}
                    service={service}
                  />
                ))}

              </div>

            )}

          </Panel>

          <Panel
            title="Health check distribution"
            description={`Healthy, degraded and failed checks · ${reportingWindow}`}
            icon={Activity}
          >

            {serviceAnalytics.isPending ? (

              <div className="h-64 animate-pulse rounded-xl bg-sentinel-elevated" />

            ) : filteredServices.length === 0 ? (

              <p className="py-16 text-center text-sm text-sentinel-muted">
                No health check statistics available.
              </p>

            ) : (

              <div className="space-y-8 py-3">

                {filteredServices.map((service) => (
                  <CheckDistribution
                    key={service.monitorId}
                    service={service}
                  />
                ))}

              </div>

            )}

          </Panel>

        </div>

        {/* Latency percentile comparison */}

        <Panel
          title="Service performance comparison"
          description={`Response time percentiles and monitoring statistics · ${reportingWindow}`}
          icon={ChartNoAxesCombined}
        >

          {serviceAnalytics.isPending ? (

            <div className="h-48 animate-pulse rounded-xl bg-sentinel-elevated" />

          ) : filteredServices.length === 0 ? (

            <p className="py-16 text-center text-sm text-sentinel-muted">
              No service performance data available.
            </p>

          ) : (

            <div className="overflow-x-auto rounded-xl border border-sentinel-border">

              <table className="w-full min-w-[850px] text-left text-sm">

                <thead className="border-b border-sentinel-border bg-sentinel-elevated text-xs text-sentinel-muted">

                  <tr>

                    {[
                      'Service',
                      'Checks',
                      'Availability',
                      'Average',
                      'P50',
                      'P95',
                      'P99',
                      'Failure rate',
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

                  {filteredServices.map((service) => (
                    <tr
                      key={service.monitorId}
                      className="hover:bg-sentinel-elevated/50"
                    >

                      <td className="px-4 py-5">

                        <p className="whitespace-nowrap font-medium">
                          {service.name}
                        </p>

                        <p className="mt-1 text-xs text-sentinel-muted">
                          {service.targetKey}
                        </p>

                      </td>

                      <td className="px-4 py-5 tabular-nums">
                        {formatNumber(
                          service.totalChecks,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 font-medium tabular-nums">
                        {formatPercentage(
                          service.availabilityPercentage,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 tabular-nums">
                        {formatLatency(
                          service.averageLatencyMs,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 tabular-nums">
                        {formatLatency(
                          service.p50LatencyMs,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 font-medium tabular-nums text-sentinel-primary">
                        {formatLatency(
                          service.p95LatencyMs,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 tabular-nums">
                        {formatLatency(
                          service.p99LatencyMs,
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-5 tabular-nums">

                        <span
                          className={
                            (service.failureRatePercentage ?? 0) > 0
                              ? 'text-sentinel-warning'
                              : 'text-sentinel-muted'
                          }
                        >
                          {formatPercentage(
                            service.failureRatePercentage,
                          )}
                        </span>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          )}

        </Panel>

        {/* Metric interpretation */}

        <div className="rounded-xl border border-sentinel-border bg-sentinel-surface p-5">

          <h3 className="flex items-center gap-2 text-sm font-semibold">

            <ChartNoAxesCombined
              size={17}
              className="text-sentinel-primary"
            />

            Understanding reliability metrics

          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

            {[
              {
                label: 'Availability',
                description:
                  'Service availability calculated by the backend from recorded health checks. It is not a guarantee of continuous uptime.',
              },
              {
                label: 'P50 latency',
                description:
                  'The median response time. Half of measured responses are at or below this value.',
              },
              {
                label: 'P95 latency',
                description:
                  'The response time at or below which approximately 95% of measured responses fall.',
              },
              {
                label: 'P99 latency',
                description:
                  'A tail-latency metric that highlights unusually slow service responses.',
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg bg-sentinel-elevated/40 p-4"
              >

                <p className="text-sm font-medium">
                  {metric.label}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-sentinel-muted">
                  {metric.description}
                </p>

              </div>
            ))}

          </div>

          <p className="mt-5 text-xs text-sentinel-muted">

            {serviceAnalytics.dataUpdatedAt
              ? `Service statistics last updated: ${new Date(
                  serviceAnalytics.dataUpdatedAt,
                ).toLocaleString()}`
              : 'Waiting for service analytics.'}

          </p>

        </div>

      </div>

    </div>
  );
}
