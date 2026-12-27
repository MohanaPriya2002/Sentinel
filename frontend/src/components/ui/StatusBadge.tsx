
export type StatusVariant =
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'info';

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  pulse?: boolean;
}

const variants: Record<
  StatusVariant,
  { container: string; dot: string }
> = {
  success: {
    container:
      'bg-sentinel-success/10 text-sentinel-success border-sentinel-success/20',
    dot: 'bg-sentinel-success',
  },

  warning: {
    container:
      'bg-sentinel-warning/10 text-sentinel-warning border-sentinel-warning/20',
    dot: 'bg-sentinel-warning',
  },

  danger: {
    container:
      'bg-sentinel-danger/10 text-sentinel-danger border-sentinel-danger/20',
    dot: 'bg-sentinel-danger',
  },

  neutral: {
    container:
      'bg-sentinel-elevated text-sentinel-muted border-sentinel-border',
    dot: 'bg-sentinel-muted',
  },

  info: {
    container:
      'bg-sentinel-info/10 text-sentinel-info border-sentinel-info/20',
    dot: 'bg-sentinel-info',
  },
};

export function StatusBadge({
  label,
  variant = 'neutral',
  pulse = false,
}: StatusBadgeProps) {
  const style = variants[variant];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium ${style.container}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${style.dot} ${
          pulse ? 'motion-safe:animate-pulse' : ''
        }`}
      />

      {label}
    </span>
  );
}
