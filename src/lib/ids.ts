import { randomUUID } from 'expo-crypto';

// Client-side UUIDs: records get their id before reaching the server,
// so a retried or queued (offline) change never creates a duplicate.
export function newId(): string {
  return randomUUID();
}