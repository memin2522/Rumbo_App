import NetInfo from '@react-native-community/netinfo';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { getDb, write } from '@/lib/db/database';
import { useLiveQuery } from '@/lib/db/useLiveQuery';
import { sync, TransientSyncError } from './engine';

export interface SyncIssue {
  id: number;
  kind: string;
  message: string;
  createdAt: string;
}

export type SyncStatus = 'offline' | 'syncing' | 'idle' | 'error';

interface SyncContextValue {
  status: SyncStatus;
  /** Local changes not yet on the server. */
  pendingCount: number;
  lastSyncAt: string | null;
  /**
   * False until the first full download of the community has finished;
   * null while the local state is still being read.
   */
  hasSynced: boolean | null;
  issues: SyncIssue[];
  syncNow: () => void;
  dismissIssues: () => Promise<void>;
}

const SyncContext = createContext<SyncContextValue | null>(null);

const PERIODIC_MS = 5 * 60 * 1000;
const CHANGE_DEBOUNCE_MS = 800;
const MAX_BACKOFF_MS = 5 * 60 * 1000;

async function loadSyncState() {
  const db = await getDb();
  const [pending, last, issues] = await Promise.all([
    db.getFirstAsync<{ n: number }>('select count(*) as n from outbox'),
    db.getFirstAsync<{ value: string }>("select value from meta where key = 'last_sync_at'"),
    db.getAllAsync<{ id: number; kind: string; message: string; created_at: string }>(
      'select * from sync_issue order by id desc limit 50',
    ),
  ]);
  return {
    pendingCount: pending?.n ?? 0,
    lastSyncAt: last?.value ?? null,
    issues: issues.map((i) => ({
      id: i.id,
      kind: i.kind,
      message: i.message,
      createdAt: i.created_at,
    })),
  };
}

export function SyncProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const canSync = session !== null;
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [failed, setFailed] = useState(false);
  const { data } = useLiveQuery(['outbox', 'meta', 'sync_issue'], loadSyncState);

  const failures = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The backoff timer calls the latest `run` through this ref.
  const runRef = useRef<() => void>(() => {});

  const run = useCallback(() => {
    if (!canSync) return;
    if (retryTimer.current) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
    setSyncing(true);
    sync()
      .then(() => {
        failures.current = 0;
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn('[sync]', error);
        setFailed(true);
        if (error instanceof TransientSyncError) {
          // Exponential backoff: 15 s, 30 s, 60 s ... up to 5 min.
          failures.current += 1;
          const delay = Math.min(15_000 * 2 ** (failures.current - 1), MAX_BACKOFF_MS);
          retryTimer.current = setTimeout(() => runRef.current(), delay);
        }
      })
      .finally(() => setSyncing(false));
  }, [canSync]);

  useEffect(() => {
    runRef.current = run;
  }, [run]);

  // Connectivity: sync as soon as the network comes back.
  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      const reachable = state.isConnected !== false && state.isInternetReachable !== false;
      setOnline(reachable);
      if (reachable) run();
    });
  }, [run]);

  // Session available, app back in the foreground, and a periodic heartbeat.
  useEffect(() => {
    if (!canSync) return;
    // Deferred so the first sync starts outside the effect body.
    const kickoff = setTimeout(run, 0);
    const interval = setInterval(run, PERIODIC_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => {
      clearTimeout(kickoff);
      clearInterval(interval);
      appState.remove();
      if (retryTimer.current) clearTimeout(retryTimer.current);
    };
  }, [canSync, run]);

  // A local change was queued: push it shortly (debounced while typing fast).
  // Only growth of the queue counts; sync itself only shrinks it.
  const pendingCount = data?.pendingCount ?? 0;
  const previousPending = useRef(pendingCount);
  useEffect(() => {
    const grew = pendingCount > previousPending.current;
    previousPending.current = pendingCount;
    if (!grew) return;
    const timer = setTimeout(run, CHANGE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [pendingCount, run]);

  const dismissIssues = useCallback(async () => {
    await write(['sync_issue'], (txn) => txn.runAsync('delete from sync_issue').then(() => undefined));
  }, []);

  const status: SyncStatus = !online || !canSync
    ? 'offline'
    : syncing
      ? 'syncing'
      : failed
        ? 'error'
        : 'idle';

  const value = useMemo<SyncContextValue>(
    () => ({
      status,
      pendingCount,
      lastSyncAt: data?.lastSyncAt ?? null,
      hasSynced: data ? data.lastSyncAt !== null : null,
      issues: data?.issues ?? [],
      syncNow: run,
      dismissIssues,
    }),
    [status, data, pendingCount, run, dismissIssues],
  );

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export function useSync(): SyncContextValue {
  const context = useContext(SyncContext);
  if (!context) throw new Error('useSync must be used within SyncProvider');
  return context;
}
