
import type { LucideIcon } from 'lucide-react';

import {
  StatusBadge,
} from './StatusBadge';

import type {
  StatusVariant,
} from './StatusBadge';

interface MetricCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;

  status?: {
    label: string;
    variant: StatusVariant;
  };

  loading?: boolean;
}

export function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  status,
  loading = false,
}: MetricCardProps) {
  return (
    <article
      aria-busy={loading}
      className="min-w-0 rounded-xl border border-sentinel-border bg-sentinel-surface p-5 transition-colors hover:border-sentinel-primary/30"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">

        <div className="rounded-lg bg-sentinel-elevated p-2.5">
          <Icon
            size={20}
            className="text-sentinel-primary"
            aria-hidden="true"
          />
        </div>

        {status && !loading && (
          <StatusBadge
            label={status.label}
            variant={status.variant}
          />
        )}

      </div>

      <p className="text-sm text-sentinel-muted">
        {label}
      </p>

      {loading ? (
        <div className="mt-3 h-8 w-24 rounded bg-sentinel-elevated motion-safe:animate-pulse" />
      ) : (
        <h3 className="mt-2 break-words text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </h3>
      )}

      {description && (
        <p className="mt-3 text-xs leading-relaxed text-sentinel-muted">
          {description}
        </p>
      )}

    </article>
  );
}
