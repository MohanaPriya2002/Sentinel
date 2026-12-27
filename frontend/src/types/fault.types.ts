export type FaultMode =
  | 'NORMAL'
  | 'SLOW'
  | 'DOWN';

export type FaultTargetKey =
  | 'auth'
  | 'payment'
  | 'notification';

export interface FaultService {
  targetKey: FaultTargetKey;
  mode: FaultMode;
}

export interface UpdateFaultPayload {
  mode: FaultMode;
}

export interface UpdateFaultResponse
  extends FaultService {
  message: string;
}

export const FAULT_SERVICE_NAMES: Record<
  FaultTargetKey,
  string
> = {
  auth: 'Authentication Service',
  payment: 'Payment Service',
  notification: 'Notification Service',
};
