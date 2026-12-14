/** The spring 2026 beta closed on 1 June 2026 (UTC). Founding members keep a quiet mark. */
export const BETA_CLOSED_AT = Date.UTC(2026, 5, 1);

/** True when a profile was created during the spring 2026 beta. Unknown or bad dates are false. */
export function isBetaMember(createdAt: string | null | undefined): boolean {
  if (!createdAt) return false;
  const t = new Date(createdAt).getTime();
  return Number.isFinite(t) && t < BETA_CLOSED_AT;
}
