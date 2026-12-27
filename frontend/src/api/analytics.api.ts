import { api } from './client';

import type {
  AnalyticsOverview,
  ServiceAnalyticsResponse,
  LatencyAnalyticsResponse,
  LatencyAnalyticsParams,
} from '../types/analytics.types';

export async function getAnalyticsOverview(
  signal?: AbortSignal,
): Promise<AnalyticsOverview> {
  const response = await api.get<AnalyticsOverview>(
    '/analytics/overview',
    { signal },
  );

  return response.data;
}

export async function getServiceAnalytics(
  signal?: AbortSignal,
): Promise<ServiceAnalyticsResponse> {
  const response =
    await api.get<ServiceAnalyticsResponse>(
      '/analytics/services',
      { signal },
    );

  return response.data;
}

export async function getLatencyAnalytics(
  params: LatencyAnalyticsParams = {},
  signal?: AbortSignal,
): Promise<LatencyAnalyticsResponse> {
  const response =
    await api.get<LatencyAnalyticsResponse>(
      '/analytics/latency',
      {
        params: {
          window: params.window ?? '24h',
          monitorId: params.monitorId,
        },
        signal,
      },
    );

  return response.data;
}