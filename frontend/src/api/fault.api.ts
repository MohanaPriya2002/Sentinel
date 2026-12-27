import { api } from './client';

import type {
  FaultService,
  FaultTargetKey,
  FaultMode,
  UpdateFaultResponse,
} from '../types/fault.types';

export async function getFaultServices(
  signal?: AbortSignal,
): Promise<FaultService[]> {
  const response = await api.get<FaultService[]>(
    '/fault-lab',
    { signal },
  );

  return response.data;
}

export async function updateFaultMode(
  targetKey: FaultTargetKey,
  mode: FaultMode,
): Promise<UpdateFaultResponse> {
  const response = await api.patch<UpdateFaultResponse>(
    `/fault-lab/${targetKey}/mode`,
    { mode },
  );

  return response.data;
}

export async function restoreAllServices(
  services: FaultService[],
): Promise<void> {
  const results = await Promise.allSettled(
    services.map((service) =>
      updateFaultMode(
        service.targetKey,
        'NORMAL',
      ),
    ),
  );

  const failures = results.filter(
    (result) => result.status === 'rejected',
  );

  if (failures.length > 0) {
    throw new Error(
      `Failed to restore ${failures.length} service(s). Refresh and retry.`,
    );
  }
}
