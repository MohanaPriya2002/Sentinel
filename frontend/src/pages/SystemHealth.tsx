import { useQuery } from '@tanstack/react-query';

import {
  Server,
  Database,
  Radio,
  Activity,
  RefreshCw,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import { getApiHealth } from '../api/health.api';

import { useConnection } from '../hooks/useConnection';

import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { Panel } from '../components/ui/Panel';

import {
  WorkerActivityPanel,
} from '../components/system/WorkerActivityPanel';

export default function SystemHealth() {
  const { status, isConnected } =
    useConnection();

  const {
    data: health,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['api-health'],

    queryFn: ({ signal }) =>
      getApiHealth(signal),

    refetchInterval: 15000,
  });

  const apiHealthy =
    !isError && health?.status === 'healthy';

  const databaseConnected =
    apiHealthy &&
    health?.database.status === 'connected';

  const infrastructureHealthy =
    apiHealthy &&
    databaseConnected &&
    isConnected;

  const realtimeStatus =
    status === 'connected'
      ? 'Connected'
      : status === 'connecting'
        ? 'Connecting'
        : 'Disconnected';

  return (
    <>
      <PageHeader
        eyebrow="Infrastructure"
        title="System Health"
        description="Live verification of Sentinel's infrastructure and monitoring activity."
        action={
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-lg border border-sentinel-border bg-sentinel-surface px-4 py-2.5 text-sm transition-colors hover:border-sentinel-primary disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                isFetching
                  ? 'motion-safe:animate-spin'
                  : ''
              }
            />

            Refresh API health
          </button>
        }
      />

      {/* Infrastructure status */}

      <div
        role="status"
        className={`mb-6 flex items-center gap-3 rounded-xl border p-4 ${
          infrastructureHealthy
            ? 'border-sentinel-success/20 bg-sentinel-success/5'
            : 'border-sentinel-warning/20 bg-sentinel-warning/5'
        }`}
      >
        {infrastructureHealthy ? (
          <CheckCircle2
            size={22}
            className="shrink-0 text-sentinel-success"
          />
        ) : (
          <AlertCircle
            size={22}
            className="shrink-0 text-sentinel-warning"
          />
        )}

        <div>
          <p className="font-medium">
            {infrastructureHealthy
              ? 'All infrastructure connections operational'
              : isPending
                ? 'Verifying infrastructure connectivity'
                : 'Infrastructure connectivity degraded or unverified'}
          </p>

          <p className="mt-1 text-xs text-sentinel-muted">
            API, database and real-time gateway
            connectivity
          </p>
        </div>
      </div>

      {/* Infrastructure metric cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">

        <MetricCard
          label="Backend API"
          value={
            apiHealthy
              ? 'Operational'
              : 'Unavailable'
          }
          icon={Server}
          description="NestJS REST API"
          loading={isPending}
          status={{
            label: apiHealthy
              ? 'Healthy'
              : 'Unavailable',

            variant: apiHealthy
              ? 'success'
              : 'danger',
          }}
        />

        <MetricCard
          label="PostgreSQL"
          value={
            databaseConnected
              ? 'Connected'
              : 'Unverified'
          }
          icon={Database}
          description="Database connectivity"
          loading={isPending}
          status={{
            label: databaseConnected
              ? 'Healthy'
              : 'Unknown',

            variant: databaseConnected
              ? 'success'
              : 'warning',
          }}
        />

        <MetricCard
          label="Real-time gateway"
          value={realtimeStatus}
          icon={Radio}
          description="Socket.IO WebSocket"
          status={{
            label: isConnected
              ? 'Live'
              : status === 'connecting'
                ? 'Connecting'
                : 'Offline',

            variant: isConnected
              ? 'success'
              : status === 'connecting'
                ? 'warning'
                : 'danger',
          }}
        />

        <MetricCard
          label="Database latency"
          value={
            apiHealthy &&
            health?.database.latencyMs != null
              ? `${health.database.latencyMs} ms`
              : '\u2014'
          }
          icon={Activity}
          description="Database health query"
          loading={isPending}
        />

      </div>

      {/* Python monitoring worker */}

      <div className="mt-6">
        <WorkerActivityPanel />
      </div>

      {/* System information */}

      <Panel
        title="System information"
        description="Backend runtime and health metadata"
        icon={Clock3}
        className="mt-6"
      >
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <p className="text-xs text-sentinel-muted">
              Service
            </p>

            <p className="mt-2 text-sm font-medium">
              {health?.service ?? '\u2014'}
            </p>
          </div>

          <div>
            <p className="text-xs text-sentinel-muted">
              API version
            </p>

            <p className="mt-2 text-sm font-medium">
              {health?.version ?? '\u2014'}
            </p>
          </div>

          <div>
            <p className="text-xs text-sentinel-muted">
              Process uptime
            </p>

            <p className="mt-2 text-sm font-medium">
              {apiHealthy && health?.uptime != null
                ? `${health.uptime} seconds`
                : '\u2014'}
            </p>
          </div>

          <div>
            <p className="text-xs text-sentinel-muted">
              Last successful health response
            </p>

            <p className="mt-2 text-sm font-medium">
              {health?.timestamp
                ? new Date(
                    health.timestamp,
                  ).toLocaleString()
                : '\u2014'}
            </p>
          </div>

        </div>

        {isError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-sentinel-danger/20 bg-sentinel-danger/5 p-3 text-sm text-sentinel-danger"
          >
            Unable to retrieve API health.
            Verify that the NestJS backend is
            running and reachable.
          </div>
        )}

      </Panel>
    </>
  );
}
