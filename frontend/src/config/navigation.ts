
import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  ChartNoAxesCombined,
  FlaskConical,
  Server,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export const navigation: NavigationItem[] = [
  {
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    description: 'Operational overview',
  },

  {
    label: 'Monitors',
    path: '/monitors',
    icon: Activity,
    description: 'Service monitoring',
  },

  {
    label: 'Incidents',
    path: '/incidents',
    icon: AlertTriangle,
    description: 'Incident management',
  },

  {
    label: 'Analytics',
    path: '/analytics',
    icon: ChartNoAxesCombined,
    description: 'Reliability analytics',
  },

  {
    label: 'Fault Lab',
    path: '/fault-lab',
    icon: FlaskConical,
    description: 'Controlled fault simulation',
  },

  {
    label: 'System Health',
    path: '/system-health',
    icon: Server,
    description: 'Infrastructure connectivity',
  },
];
