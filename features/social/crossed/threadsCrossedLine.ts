import type { ThreadsCrossing } from '../../../lib/api/threads';

/** "@a and @b both rank X near the top": the sentence, shared by the card and screen readers. */
export function threadsCrossedLine(c: Pick<ThreadsCrossing, 'a' | 'b' | 'placeName'>): string {
  return `@${c.a.username} and @${c.b.username} both rank ${c.placeName} near the top`;
}
