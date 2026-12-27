import type {
  HealthCheck,
  HealthCheckStatus,
} from '../../types/monitor.types';

interface HealthCheckBarProps {
  checks: HealthCheck[];
  limit?: number;
}

const statusStyles: Record<
  HealthCheckStatus,
  string
> = {
  UP: 'bg-sentinel-success',

  DEGRADED: 'bg-sentinel-warning',

  DOWN: 'bg-sentinel-danger',
};

export function HealthCheckBar({
  checks,
  limit = 30,
}: HealthCheckBarProps) {
  const recentChecks = checks
    .slice(0, limit)
    .reverse();

  const emptySlots = Math.max(
    0,
    limit - recentChecks.length,
  );

  return (
    <div className="mt-4">

      <div
        className="flex gap-0.5"
        role="group"
        aria-label="Recent health check history, oldest to newest"
      >

        {Array.from({
          length: emptySlots,
        }).map((_, index) => (
          <div
            key={`empty-${index}`}
            title="No recorded check"
            aria-hidden="true"
            className="h-6 min-w-0 flex-1 rounded-sm bg-sentinel-elevated"
          />
        ))}

        {recentChecks.map((check) => {
          const latency =
            check.responseTimeMs == null
              ? 'Unavailable'
              : `${check.responseTimeMs} ms`;

          const tooltip = [
            `Status: ${check.status}`,
            `Latency: ${latency}`,
            `HTTP: ${check.statusCode ?? 'N/A'}`,
            new Date(
              check.checkedAt,
            ).toLocaleString(),
            check.errorMessage,
          ]
            .filter(Boolean)
            .join('\n');

          return (
            <div
              key={check.id}
              title={tooltip}
              aria-label={tooltip}
              role="img"
              tabIndex={0}
              className={`h-6 min-w-0 flex-1 rounded-sm transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 ${
                statusStyles[check.status] ??
                'bg-sentinel-elevated'
              }`}
            />
          );
        })}

      </div>

      <div className="mt-2 flex justify-between text-[10px] text-sentinel-muted">

        <span>Older checks</span>

        <span>Latest check</span>

      </div>

    </div>
  );
}