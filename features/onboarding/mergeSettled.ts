/**
 * Flattens settled per-category lists. Partial failure keeps what loaded;
 * if every request failed, rethrows the first reason so the screen shows
 * an error with Try again instead of an empty list.
 */
export function mergeSettled<T>(results: readonly PromiseSettledResult<readonly T[]>[]): T[] {
  const loaded = results.filter((r): r is PromiseFulfilledResult<readonly T[]> => r.status === 'fulfilled');
  if (results.length > 0 && loaded.length === 0) {
    throw (results[0] as PromiseRejectedResult).reason;
  }
  return loaded.flatMap((r) => [...r.value]);
}
