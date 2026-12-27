import { api } from './client';

import type {
  Incident,
  IncidentSummary,
} from '../types/incident.types';

export async function getIncidentSummary(
  signal?: AbortSignal,
): Promise<IncidentSummary> {
  const response = await api.get<IncidentSummary>(
    '/incidents/summary',
    { signal },
  );

  return response.data;
}

export async function getIncidents(
  signal?: AbortSignal,
): Promise<Incident[]> {
  const response = await api.get<Incident[]>(
    '/incidents',
    { signal },
  );

  return response.data;
}