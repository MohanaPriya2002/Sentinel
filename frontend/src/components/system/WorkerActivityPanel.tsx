import {
  Terminal,
  Activity,
  Clock3,
  Server,
  Info,
} from 'lucide-react';

import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';

import {
  useWorkerActivity,
} from '../../hooks/useWorkerActivity';

const statusConfig = {
  active: {
    label: 'Active',
    variant: 'success',
    description:
      'Recent health checks received from all active monitoring targets.',
  },

  stale: {
    label: 'Stale activity',
    variant: 'warning',
    description:
      'One or more active targets have not reported a recent health check.',
  },

  idle: {
    label: 'Idle',
    variant: 'neutral',
    description:
      'No active monitoring targets are currently configured.',
  },

  unknown: {
    label: 'Unknown',
    variant: 'neutral',
    description:
      'Insufficient monitoring data to determine worker activity.',
  },
} as const;

export function WorkerActivityPanel() {
  const worker = useWorkerActivity();

  const config = statusConfig[worker.status];

  const metrics = [
    {
      label: 'Active monitoring targets',
      value: worker.activeCount,
      icon: Server,
    },
    {
      label: 'Recently checked',
      value: worker.recentCount,
      icon: Activity,
    },
    {
      label: 'Stale targets',
      value: worker.staleCount,
      icon: Clock3,
    },
    {
      label: 'Paused targets',
      value: worker.pausedCount,
      icon: Server,
    },
  ];

  return (
    <Panel
      title="Monitoring worker"
      description="Python asynchronous health check activity"
      icon={Terminal}
      action={
        <StatusBadge
          label={config.label}
          variant={config.variant}
          pulse={worker.status === 'active'}
        />
      }
    >
      <div className="space-y-5">

        <div className="rounded-xl border border-sentinel-border bg-sentinel-elevated/40 p-5">

          <p className="text-sm text-sentinel-muted">
            Inferred worker activity
          </p>

          <h3 className="mt-2 text-2xl font-semibold">
            {worker.isLoading
              ? 'Checking activity...'
              : config.label}
          </h3>

          <p className="mt-2 text-sm text-sentinel-muted">
            {config.description}
          </p>

        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.label}
                className="rounded-xl border border-sentinel-border bg-sentinel-elevated/40 p-4"
              >

                <Icon
                  size={20}
                  className="text-sentinel-primary"
                />

                <p className="mt-3 text-xs text-sentinel-muted">
                  {metric.label}
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {worker.isLoading ||
                  worker.status === 'unknown'
                    ? '—'
                    : metric.value}
                </p>

              </div>
            );
          })}

        </div>

        <div className="grid grid-cols-1 gap-4 rounded-xl border border-sentinel-border p-5 sm:grid-cols-2">

          <div>

            <p className="text-xs text-sentinel-muted">
              Last recorded health check
            </p>

            <p className="mt-2 text-sm font-medium">
              {worker.lastCheckedAt
                ? new Date(
                    worker.lastCheckedAt,
                  ).toLocaleString()
                : 'Unavailable'}
            </p>

          </div>

          <div>

            <p className="text-xs text-sentinel-muted">
              Time since last check
            </p>

            <p className="mt-2 text-sm font-medium">
              {worker.secondsSinceLastCheck !== null
                ? `${worker.secondsSinceLastCheck}s ago`
                : 'Unavailable'}
            </p>

          </div>

        </div>

        {worker.unknownCount > 0 && (
          <p className="text-sm text-yellow-400">
            Monitoring data unavailable for{' '}
            {worker.unknownCount} active target(s).
          </p>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-sentinel-border bg-sentinel-surface p-4">

          <Info
            size={18}
            className="mt-0.5 shrink-0 text-sentinel-primary"
          />

          <p className="text-xs leading-relaxed text-sentinel-muted">
            Worker activity is inferred from recorded
            health checks, not a dedicated process
            heartbeat. A target is considered stale
            when no check is recorded within three
            configured monitoring intervals plus its
            timeout. Failed service checks also count
            as worker activity.
          </p>

        </div>

      </div>
    </Panel>
  );
}
