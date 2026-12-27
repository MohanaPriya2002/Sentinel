export interface AnalyticsOverview {
  window: string;
  start: string;
  end: string;

  totalServices: number;
  activeServices: number;

  totalChecks: number;
  failedChecks: number;
  degradedChecks: number;

  availabilityPercentage: number | null;
  servicesWithoutData: number;
}

export interface ServiceAnalytics {
  monitorId: string;
  name: string;
  targetKey: string;
  isActive: boolean;

  totalChecks: number;
  healthyChecks: number;
  failedChecks: number;
  degradedChecks: number;

  availabilityPercentage: number | null;
  failureRatePercentage: number | null;
  degradationRatePercentage: number | null;

  averageLatencyMs: number | null;
  p50LatencyMs: number | null;
  p95LatencyMs: number | null;
  p99LatencyMs: number | null;

  lastCheckedAt: string | null;
}

export interface ServiceAnalyticsResponse {
  window: string;
  start: string;
  end: string;
  services: ServiceAnalytics[];
}

export interface LatencyDataPoint {
  timestamp: string;
  monitorId: string;
  name: string;
  totalChecks: number;
  averageLatencyMs: number | null;
  p95LatencyMs: number | null;
}

export interface LatencyAnalyticsResponse {
  window: string;
  bucket: string;
  data: LatencyDataPoint[];
}

export type LatencyMetric =
  | 'averageLatencyMs'
  | 'p95LatencyMs';

export interface LatencyAnalyticsParams {
  window?: AnalyticsWindow;
  monitorId?: string;
}

export type AnalyticsWindow =
  | '1h'
  | '24h'
  | '7d'
  | '30d';