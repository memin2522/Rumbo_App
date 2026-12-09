import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { notifyChange } from './changes';
import { CATALOG_TABLES, COMMUNITY_TABLES, MIGRATIONS, type Table } from './schema';

const db = openDatabaseSync('rumbo.db');

let ready: Promise<SQLiteDatabase> | null = null;

async function migrate(): Promise<SQLiteDatabase> {
  await db.execAsync('pragma journal_mode = wal; pragma foreign_keys = on;');
  const row = await db.getFirstAsync<{ user_version: number }>('pragma user_version');
  const current = row?.user_version ?? 0;
  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.withExclusiveTransactionAsync(async (txn) => {
      await txn.execAsync(MIGRATIONS[version]);
      // PRAGMA does not accept bound parameters; version is a trusted integer.
      await txn.execAsync(`pragma user_version = ${version + 1}`);
    });
  }
  return db;
}

/** The local database, created and migrated on first use. */
export function getDb(): Promise<SQLiteDatabase> {
  if (!ready) {
    ready = migrate().catch((error: unknown) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

/**
 * Runs `task` in an exclusive transaction and, once it commits, tells live
 * queries which tables changed.
 */
export async function write<T>(
  tables: readonly Table[],
  task: (txn: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  const database = await getDb();
  let result: T | undefined;
  await database.withExclusiveTransactionAsync(async (txn) => {
    result = await task(txn);
  });
  notifyChange(tables);
  return result as T;
}

export async function getMeta(key: string): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(
    'select value from meta where key = ?',
    key,
  );
  return row?.value ?? null;
}

export async function setMeta(txn: SQLiteDatabase, key: string, value: string | null) {
  if (value === null) {
    await txn.runAsync('delete from meta where key = ?', key);
  } else {
    await txn.runAsync(
      'insert into meta (key, value) values (?, ?) on conflict (key) do update set value = excluded.value',
      key,
      value,
    );
  }
}

/** Removes every trace of the community's data (sign-out, Ley 1581). */
export async function wipeCommunityData(): Promise<void> {
  await write([...COMMUNITY_TABLES, 'meta'], async (txn) => {
    for (const table of COMMUNITY_TABLES) {
      await txn.runAsync(`delete from ${table}`);
    }
    await txn.runAsync("delete from meta where key <> 'catalog_synced_at'");
  });
}

export { CATALOG_TABLES, COMMUNITY_TABLES };
