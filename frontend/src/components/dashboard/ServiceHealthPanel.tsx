import {
  Activity,
  AlertTriangle,
  Server,
  RefreshCw,
} from 'lucide-react';

import {
  Panel,
} from '../ui/Panel';

import {
  ServiceHealthCard,
} from './ServiceHealthCard';

import {
  useServiceHealth,
} from '../../hooks/useServiceHealth';

export function ServiceHealthPanel() {
  const {
    services,
    isLoading,
    isFetching,
    hasError,
    monitorsError,
    window,
  } = useServiceHealth();

  return (
    <Panel
      title="Service health"
      description="Latest monitored service states"
      icon={Activity}
      action={
        isFetching ? (
          <RefreshCw
            size={15}
            aria-label="Refreshing service data"
            className="text-sentinel-primary motion-safe:animate-spin"
          />
        ) : null
      }
    >

      {hasError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-sentinel-warning/20 bg-sentinel-warning/5 p-3"
        >

          <AlertTriangle
            size={16}
            className="mt-0.5 shrink-0 text-sentinel-warning"
          />

          <p className="text-xs text-sentinel-warning">
            Some service data could not be refreshed.
            Retrying automatically.
          </p>

        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">

          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 rounded-xl bg-sentinel-elevated motion-safe:animate-pulse"
            />
          ))}

        </div>
      ) : services.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">

          <Server
            size={32}
            className="text-sentinel-muted"
          />

          <p className="text-sm font-medium">
            {monitorsError
              ? 'Service data unavailable'
              : 'No monitored services'}
          </p>

          <p className="text-xs text-sentinel-muted">
            {monitorsError
              ? 'Unable to retrieve registered monitors.'
              : 'Register a monitor to start tracking service health.'}
          </p>

        </div>
      ) : (
        <div className="space-y-4">

          {services.map((service) => (
            <ServiceHealthCard
              key={service.monitor.id}
              monitor={service.monitor}
              analytics={service.analytics}
              checks={service.checks}
              isLoading={service.isLoading}
              hasError={service.hasError}
              window={window}
            />
          ))}

        </div>
      )}

      {/* Health history legend */}

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-sentinel-border pt-4">

        <div className="flex items-center gap-1.5 text-[10px] text-sentinel-muted">

          <span className="h-2 w-2 rounded-sm bg-sentinel-success" />

          Healthy

        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-sentinel-muted">

          <span className="h-2 w-2 rounded-sm bg-sentinel-warning" />

          Degraded

        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-sentinel-muted">

          <span className="h-2 w-2 rounded-sm bg-sentinel-danger" />

          Down

        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-sentinel-muted">

          <span className="h-2 w-2 rounded-sm bg-sentinel-elevated" />

          No data

        </div>

      </div>

    </Panel>
  );
}