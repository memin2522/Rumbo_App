import type { Table } from './schema';

type Listener = (tables: ReadonlySet<Table>) => void;

const listeners = new Set<Listener>();
let pending = new Set<Table>();
let scheduled = false;

/**
 * Every local write reports the tables it touched. Notifications are batched,
 * so a sync that writes hundreds of rows re-runs each live query once.
 */
export function notifyChange(tables: readonly Table[]): void {
  for (const table of tables) pending.add(table);
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    const changed = pending;
    pending = new Set();
    scheduled = false;
    for (const listener of listeners) listener(changed);
  }, 0);
}

export function subscribeToChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
