import {
  StatusBadge,
} from '../ui/StatusBadge';

import type {
  StatusVariant,
} from '../ui/StatusBadge';

import type {
  MonitorDisplayStatus,
} from '../../types/monitor.types';

const statusConfig: Record<
  MonitorDisplayStatus,
  {
    label: string;
    variant: StatusVariant;
  }
> = {
  operational: {
    label: 'Operational',
    variant: 'success',
  },

  degraded: {
    label: 'Degraded',
    variant: 'warning',
  },

  down: {
    label: 'Down',
    variant: 'danger',
  },

  paused: {
    label: 'Paused',
    variant: 'neutral',
  },

  unknown: {
    label: 'Unknown',
    variant: 'neutral',
  },
};

interface MonitorStatusBadgeProps {
  status: MonitorDisplayStatus;
}

export function MonitorStatusBadge({
  status,
}: MonitorStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <StatusBadge
      label={config.label}
      variant={config.variant}
      pulse={status === 'down'}
    />
  );
}