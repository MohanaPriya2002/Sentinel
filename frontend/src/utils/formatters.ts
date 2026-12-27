export const EMPTY_VALUE = '\u2014';

export function formatPercentage(
  value: number | null | undefined,
): string {
  if (value == null || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }

  return `${Number(value.toFixed(2))}%`;
}

export function formatDuration(
  seconds: number | null | undefined,
): string {
  if (
    seconds == null ||
    !Number.isFinite(seconds) ||
    seconds < 0
  ) {
    return EMPTY_VALUE;
  }

  const total = Math.round(seconds);

  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
}