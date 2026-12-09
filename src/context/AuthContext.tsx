import { isAuthRetryableFetchError, type Session } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { getMeta, setMeta, wipeCommunityData, write } from '@/lib/db/database';
import { getErrorMessage } from '@/lib/errors';
import { AUTH_STORAGE_KEY, supabase } from '@/lib/supabase';

export interface Leader {
  id: string;
  communityId: string;
  communityName: string;
  fullName: string;
}

interface AuthContextValue {
  /** Null while offline with an expired token: the app still works locally. */
  session: Session | null;
  leader: Leader | null;
  isLoading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Signs out and erases this device's copy of the community's data. */
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const LEADER_KEY = 'leader';

interface LeaderRow {
  id: string;
  community_id: string;
  full_name: string;
  community: { name: string } | null;
}

async function fetchLeader(userId: string): Promise<Leader | null> {
  const { data, error } = await supabase
    .from('leader')
    .select('id, community_id, full_name, community(name)')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as LeaderRow;
  return {
    id: row.id,
    communityId: row.community_id,
    communityName: row.community?.name ?? '',
    fullName: row.full_name,
  };
}

async function readCachedLeader(): Promise<Leader | null> {
  const raw = await getMeta(LEADER_KEY);
  return raw ? (JSON.parse(raw) as Leader) : null;
}

/**
 * Stores the profile on the device so the app opens offline. A different
 * leader (or community) on this device starts from an empty local copy.
 */
async function cacheLeader(leader: Leader) {
  const cached = await readCachedLeader();
  if (cached && (cached.id !== leader.id || cached.communityId !== leader.communityId)) {
    await wipeCommunityData();
  }
  await write(['meta', 'leader'], async (txn) => {
    await setMeta(txn, LEADER_KEY, JSON.stringify(leader));
    await txn.runAsync(
      `insert into leader (id, community_id, full_name) values (?, ?, ?)
       on conflict (id) do update set community_id = excluded.community_id, full_name = excluded.full_name`,
      leader.id,
      leader.communityId,
      leader.fullName,
    );
  });
}

type Profile = { userId: string; leader: Leader | null };

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [booted, setBooted] = useState(false);
  // Profile used while the session cannot be refreshed (no connection).
  const [offlineLeader, setOfflineLeader] = useState<Leader | null>(null);
  // The profile is stored with the user it belongs to, so a stale profile is
  // never exposed after sign-out without resetting state inside an effect.
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [{ data, error }, cached] = await Promise.all([
        supabase.auth.getSession(),
        readCachedLeader().catch(() => null),
      ]);
      if (cancelled) return;
      if (data.session) {
        setSession(data.session);
      } else if (error && isAuthRetryableFetchError(error) && cached) {
        // Token expired while offline: keep working on the local copy. The
        // auto-refresh restores the session once the network is back.
        setOfflineLeader(cached);
      }
      setBooted(true);
    })();
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Supabase calls must not be awaited inside this callback.
      setSession(newSession);
      if (newSession) setOfflineLeader(null);
      if (event === 'SIGNED_OUT') setOfflineLeader(null);
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id ?? null;
  const profileReady = profile !== null && profile.userId === userId;
  const leader = profileReady ? profile.leader : userId === null ? offlineLeader : null;
  const leaderLoading = userId !== null && !profileReady;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchLeader(userId)
      .then(async (result) => {
        if (cancelled) return;
        if (!result) {
          setAuthError('Esta cuenta no está vinculada a ninguna comunidad.');
          setProfile({ userId, leader: null });
          void supabase.auth.signOut();
          return;
        }
        await cacheLeader(result);
        if (!cancelled) setProfile({ userId, leader: result });
      })
      .catch(async (error: unknown) => {
        if (cancelled) return;
        // Offline at startup with a valid token: use the stored profile.
        const cached = await readCachedLeader().catch(() => null);
        if (cancelled) return;
        if (cached && cached.id === userId) {
          setProfile({ userId, leader: cached });
        } else {
          setAuthError(getErrorMessage(error));
          setProfile({ userId, leader: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(getErrorMessage(error));
    }
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    // Offline with an expired token supabase-js keeps the stored session;
    // remove it so the leader is not signed back in when the network returns.
    if (error) localStorage.removeItem(AUTH_STORAGE_KEY);
    await wipeCommunityData();
    setOfflineLeader(null);
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      leader,
      isLoading: !booted || leaderLoading,
      authError,
      signIn,
      signOut,
    }),
    [session, leader, booted, leaderLoading, authError, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
