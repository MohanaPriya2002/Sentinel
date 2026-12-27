import { Server } from 'lucide-react';

import {
  StatusBadge,
} from '../ui/StatusBadge';

import type {
  StatusVariant,
} from '../ui/StatusBadge';

import {
  HealthCheckBar,
} from './HealthCheckBar';

import type {
  Monitor,
  HealthCheck,
} from '../../types/monitor.types';

import type {
  ServiceAnalytics,
} from '../../types/analytics.types';

interface ServiceHealthCardProps {
  monitor: Monitor;
  analytics?: ServiceAnalytics;
  checks: HealthCheck[];
  isLoading: boolean;
  hasError: boolean;
  window: string;
}

interface ServiceStatus {
  label: string;
  variant: StatusVariant;
}

function getServiceStatus(
  monitor: Monitor,
  latestCheck: HealthCheck | undefined,
  hasError: boolean,
  isLoading: boolean,
): ServiceStatus {
  if (!monitor.isActive) {
    return {
      label: 'Paused',
      variant: 'neutral',
    };
  }

  if (hasError) {
    return {
      label: 'Data unavailable',
      variant: 'warning',
    };
  }

  if (!latestCheck) {
    return {
      label: isLoading
        ? 'Checking'
        : 'No data',

      variant: 'neutral',
    };
  }

  const checkAge =
    Date.now() -
    new Date(latestCheck.checkedAt).getTime();

  const staleThreshold = Math.max(
    30000,
    monitor.intervalSeconds * 3000 +
      monitor.timeoutMs,
  );

  if (checkAge > staleThreshold) {
    return {
      label: 'Stale',
      variant: 'warning',
    };
  }

  switch (latestCheck.status) {
    case 'UP':
      return {
        label: 'Operational',
        variant: 'success',
      };

    case 'DEGRADED':
      return {
        label: 'Degraded',
        variant: 'warning',
      };

    case 'DOWN':
      return {
        label: 'Down',
        variant: 'danger',
      };

    default:
      return {
        label: 'Unknown',
        variant: 'neutral',
      };
  }
}

function formatLatency(
  value: number | null | undefined,
) {
  return value == null
    ? '\u2014'
    : `${Math.round(value)} ms`;
}

export function ServiceHealthCard({
  monitor,
  analytics,
  checks,
  isLoading,
  hasError,
  window,
}: ServiceHealthCardProps) {
  const latestCheck = checks[0];

  const status = getServiceStatus(
    monitor,
    latestCheck,
    hasError,
    isLoading,
  );

  const availability =
    analytics?.availabilityPercentage == null
      ? '\u2014'
      : `${Number(
          analytics.availabilityPercentage.toFixed(2),
        )}%`;

  return (
    <article
      aria-busy={isLoading}
      className="min-w-0 rounded-xl border border-sentinel-border bg-sentinel-bg/40 p-4 transition-colors hover:border-sentinel-primary/30"
    >

      {/* Service identity */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex min-w-0 items-center gap-3">

          <div className="shrink-0 rounded-lg bg-sentinel-elevated p-2.5">

            <Server
              size={18}
              className="text-sentinel-primary"
              aria-hidden="true"
            />

          </div>

          <div className="min-w-0">

            <h3 className="break-words text-sm font-semibold">
              {monitor.name}
            </h3>

            <p className="mt-1 text-xs text-sentinel-muted">
              {monitor.targetKey}
              {' \u00b7 '}
              Every {monitor.intervalSeconds}s
            </p>

          </div>

        </div>

        <StatusBadge
          label={status.label}
          variant={status.variant}
          pulse={
            status.label === 'Operational'
          }
        />

      </div>

      {/* Service metrics */}

      <div className="mt-5 grid grid-cols-2 gap-3">

        <div>

          <p className="text-xs text-sentinel-muted">
            Availability ({window})
          </p>

          <p className="mt-1 text-lg font-semibold tabular-nums">
            {availability}
          </p>

        </div>

        <div>

          <p className="text-xs text-sentinel-muted">
            Latest latency
          </p>

          <p className="mt-1 text-lg font-semibold tabular-nums">
            {formatLatency(
              latestCheck?.responseTimeMs,
            )}
          </p>

        </div>

        <div>

          <p className="text-xs text-sentinel-muted">
            Average latency
          </p>

          <p className="mt-1 text-sm font-medium tabular-nums">
            {formatLatency(
              analytics?.averageLatencyMs,
            )}
          </p>

        </div>

        <div>

          <p className="text-xs text-sentinel-muted">
            P95 latency
          </p>

          <p className="mt-1 text-sm font-medium tabular-nums">
            {formatLatency(
              analytics?.p95LatencyMs,
            )}
          </p>

        </div>

      </div>

      {/* Historical health checks */}

      {isLoading ? (
        <div className="mt-4 h-6 rounded bg-sentinel-elevated motion-safe:animate-pulse" />
      ) : (
        <HealthCheckBar
          checks={checks}
          limit={30}
        />
      )}

      {/* Last check information */}

      <div className="mt-3 border-t border-sentinel-border pt-3">

        <p className="text-[11px] text-sentinel-muted">

          {latestCheck
            ? `Last checked: ${new Date(
                latestCheck.checkedAt,
              ).toLocaleTimeString()}`
            : 'No health checks recorded'}

        </p>

        {hasError && (
          <p className="mt-2 text-xs text-sentinel-warning">
            Health history refresh failed.
            Displayed values may be outdated.
          </p>
        )}

        {latestCheck?.errorMessage && (
          <p className="mt-2 break-words text-xs text-sentinel-danger">
            {latestCheck.errorMessage}
          </p>
        )}

      </div>

    </article>
  );
}