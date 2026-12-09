import { useEffect, useState } from 'react';

import { subscribeToChanges } from './changes';
import type { Table } from './schema';

export interface LiveQuery<T> {
  /** Undefined until the first result for the current arguments arrives. */
  data: T | undefined;
  error: unknown;
}

interface Snapshot<T> {
  key: string;
  data?: T;
  error?: unknown;
}

/**
 * Runs `query(...args)` against the local database and re-runs it whenever
 * one of `tables` changes. Reads never touch the network, so screens work
 * the same online and offline.
 */
export function useLiveQuery<A extends unknown[], T>(
  tables: readonly Table[],
  query: (...args: A) => Promise<T>,
  ...args: A
): LiveQuery<T> {
  const key = JSON.stringify(args);
  const tablesKey = tables.join(',');
  const [snapshot, setSnapshot] = useState<Snapshot<T>>({ key: '' });

  useEffect(() => {
    let cancelled = false;
    let running = false;
    let rerun = false;
    const parsedArgs = JSON.parse(key) as A;
    const watched = new Set(tablesKey.split(','));

    const run = () => {
      if (running) {
        rerun = true;
        return;
      }
      running = true;
      query(...parsedArgs)
        .then((data) => {
          if (!cancelled) setSnapshot({ key, data });
        })
        .catch((error: unknown) => {
          // A failed refresh keeps the last good data for the same arguments.
          if (!cancelled) {
            setSnapshot((previous) => ({
              key,
              data: previous.key === key ? previous.data : undefined,
              error,
            }));
          }
        })
        .finally(() => {
          running = false;
          if (rerun && !cancelled) {
            rerun = false;
            run();
          }
        });
    };

    run();
    const unsubscribe = subscribeToChanges((changed) => {
      for (const table of changed) {
        if (watched.has(table)) {
          run();
          return;
        }
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [query, key, tablesKey]);

  // Results computed for previous arguments are never shown for new ones.
  if (snapshot.key !== key) return { data: undefined, error: undefined };
  return { data: snapshot.data, error: snapshot.error };
}
