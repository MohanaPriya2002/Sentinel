
import api from './client';

import type {
  ApiHealth,
} from '../types/health.types';

export async function getApiHealth(
  signal?: AbortSignal,
): Promise<ApiHealth> {
  const response = await api.get<ApiHealth>(
    '/health',
    { signal },
  );

  return response.data;
}
