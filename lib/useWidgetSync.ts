/**
 * Keeps the iOS "Your thread" widget in step with the signed-in person's
 * rankings. Mounted once, in app/_layout.tsx.
 *
 * Reads through the same TanStack Query cache the screens use (summary to
 * pick the longest list, then that list's full ranking), so every rerank,
 * new rank or removal that invalidates `rankings` also refreshes the widget.
 * On sign-out it writes an empty snapshot so the previous account's places
 * never linger on the home screen.
 */
import { useEffect } from 'react';
import { useRankingSummary, useRankings } from './hooks';
import { useSession } from './session';
import { buildWidgetSnapshot, pickWidgetCategory } from './widgetSnapshot';
import { syncWidget } from './widget';

export function useWidgetSync(): void {
  const { userId } = useSession();
  const summary = useRankingSummary(userId);
  const category = pickWidgetCategory(summary.data);
  // `useRankings` needs a category; the query stays disabled without a user,
  // and its result is ignored below when the person has ranked nothing.
  const rankings = useRankings(category ? userId : null, category ?? 'cafe');

  useEffect(() => {
    if (!userId) {
      syncWidget(buildWidgetSnapshot(null, []));
      return;
    }
    if (!summary.isSuccess) return; // loading or failed: keep the last snapshot
    if (!category) {
      syncWidget(buildWidgetSnapshot(null, []));
      return;
    }
    if (!rankings.isSuccess) return;
    syncWidget(buildWidgetSnapshot(category, rankings.data));
  }, [userId, summary.isSuccess, category, rankings.isSuccess, rankings.data]);
}
