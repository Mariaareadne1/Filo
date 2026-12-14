/**
 * Bridge to the iOS "Your thread" widget (targets/widget).
 *
 * Writes the snapshot as a JSON string into the shared App Group's
 * UserDefaults through @bacons/apple-targets' ExtensionStorage, then asks
 * WidgetKit to reload the timeline. Everything here is best-effort: on
 * Android/web, in Jest, or in a dev build compiled before the widget target
 * existed, it is a silent no-op and never throws into the app.
 */
import { Platform } from 'react-native';
import type { WidgetSnapshot } from './widgetSnapshot';

/** Must match app.json ios.entitlements and targets/widget (APP_GROUP / kind). */
export const WIDGET_APP_GROUP = 'group.com.anonymous.Filo';
export const WIDGET_SNAPSHOT_KEY = 'filo.widget.snapshot';
export const WIDGET_KIND = 'FiloThreadWidget';

interface StorageLike {
  set(key: string, value?: string): void;
}
interface StorageModule {
  ExtensionStorage: { new (group: string): StorageLike; reloadWidget(name?: string): void };
}

let cached: StorageModule | null | undefined;

function loadStorage(): StorageModule | null {
  if (cached !== undefined) return cached;
  cached = null;
  if (Platform.OS !== 'ios') return cached;
  // The JS shim stubs itself when the native module is absent, but it reads
  // the `expo` global at import time; guard the require so a missing global
  // or package can never crash startup.
  const hasNative = Boolean((globalThis as { expo?: { modules?: Record<string, unknown> } }).expo?.modules?.ExtensionStorage);
  if (!hasNative) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require('@bacons/apple-targets') as StorageModule;
  } catch (e) {
    if (__DEV__) console.warn('[filo] widget storage unavailable', e);
  }
  return cached;
}

/** Last JSON written, so identical refetches don't wake WidgetKit. */
let lastWritten: string | null = null;

/** Compares snapshots ignoring the timestamp. */
function contentKey(snapshot: WidgetSnapshot): string {
  return JSON.stringify({ ...snapshot, updatedAt: undefined });
}

export function syncWidget(snapshot: WidgetSnapshot): void {
  const mod = loadStorage();
  if (!mod) return;
  const key = contentKey(snapshot);
  if (key === lastWritten) return;
  try {
    new mod.ExtensionStorage(WIDGET_APP_GROUP).set(WIDGET_SNAPSHOT_KEY, JSON.stringify(snapshot));
    mod.ExtensionStorage.reloadWidget(WIDGET_KIND);
    lastWritten = key;
  } catch (e) {
    if (__DEV__) console.warn('[filo] widget sync failed', e);
  }
}
