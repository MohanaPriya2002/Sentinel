import {
  Server,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  PauseCircle,
  HelpCircle,
} from 'lucide-react';

interface MonitorSummaryProps {
  summary: {
    total: number;
    active: number;
    operational: number;
    degraded: number;
    down: number;
    paused: number;
    unknown: number;
  };

  isLoading?: boolean;
}

export function MonitorSummary({
  summary,
  isLoading = false,
}: MonitorSummaryProps) {
  const metrics = [
    {
      label: 'Total monitors',
      value: summary.total,
      icon: Server,
      color: 'text-sentinel-primary',
      background: 'bg-sentinel-primary/10',
    },
    {
      label: 'Operational',
      value: summary.operational,
      icon: CheckCircle2,
      color: 'text-sentinel-success',
      background: 'bg-sentinel-success/10',
    },
    {
      label: 'Degraded',
      value: summary.degraded,
      icon: AlertTriangle,
      color: 'text-sentinel-warning',
      background: 'bg-sentinel-warning/10',
    },
    {
      label: 'Down',
      value: summary.down,
      icon: XCircle,
      color: 'text-sentinel-danger',
      background: 'bg-sentinel-danger/10',
    },
    {
      label: 'Paused',
      value: summary.paused,
      icon: PauseCircle,
      color: 'text-sentinel-muted',
      background: 'bg-sentinel-elevated',
    },
    {
      label: 'Unknown',
      value: summary.unknown,
      icon: HelpCircle,
      color: 'text-sentinel-muted',
      background: 'bg-sentinel-elevated',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

      {metrics.map((metric) => {
        const Icon = metric.icon;

        return (
          <div
            key={metric.label}
            className="rounded-xl border border-sentinel-border bg-sentinel-surface p-4"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${metric.background}`}
            >
              <Icon
                size={20}
                className={metric.color}
              />
            </div>

            <p className="text-xs text-sentinel-muted">
              {metric.label}
            </p>

            <p className="mt-2 text-2xl font-semibold">
              {isLoading ? '—' : metric.value}
            </p>
          </div>
        );
      })}

    </div>
  );
}