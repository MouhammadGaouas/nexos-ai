import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

import { DEFAULTS } from '@/constants/defaults';
import { legacyStorage } from '@/services/storage/asyncStorage';

const DATABASE_NAME = 'mouh-ai.db';
const DATABASE_VERSION = 5;

const REMOVED_SEEDED_MEMORY_ID = 'm2';
const REMOVED_SEEDED_MEMORY_TEXT = 'My long-term direction is AI and Machine Learning.';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndInitialize().catch(error => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

async function openAndInitialize(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  if (Platform.OS !== 'web') {
    await db.execAsync('PRAGMA journal_mode = WAL');
  }
  await db.execAsync('PRAGMA foreign_keys = ON');
  await migrate(db);
  await seedIfNeeded(db);
  return db;
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY NOT NULL,
        conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
        text TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation
        ON chat_messages (conversation_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_conversations_updated
        ON conversations (updated_at);
      DROP TABLE IF EXISTS messages;
      DROP TABLE IF EXISTS tasks;
      DROP TABLE IF EXISTS goals;
    `);
    version = DATABASE_VERSION;
  } else {
    if (version === 1) {
      await db.execAsync('DROP TABLE IF EXISTS messages');
      version = 2;
    }

    if (version === 2) {
      await db.runAsync(
        'DELETE FROM memories WHERE id = ? AND text = ?',
        REMOVED_SEEDED_MEMORY_ID,
        REMOVED_SEEDED_MEMORY_TEXT
      );
      version = 3;
    }

    if (version === 3) {
      await db.execAsync(`
        DROP TABLE IF EXISTS tasks;
        DROP TABLE IF EXISTS goals;
      `);
      version = 4;
    }

    if (version === 4) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS conversations (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS chat_messages (
          id TEXT PRIMARY KEY NOT NULL,
          conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
          role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
          text TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation
          ON chat_messages (conversation_id, created_at);
        CREATE INDEX IF NOT EXISTS idx_conversations_updated
          ON conversations (updated_at);
      `);
      version = 5;
    }
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

async function seedIfNeeded(db: SQLite.SQLiteDatabase): Promise<void> {
  const seeded = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    'seeded'
  );
  if (seeded) return;

  const legacy = await legacyStorage.load();
  const memories = (
    legacy ? (legacy.memories ?? DEFAULTS.memories) : DEFAULTS.memories
  ).filter(
    memory =>
      memory.id !== REMOVED_SEEDED_MEMORY_ID || memory.text !== REMOVED_SEEDED_MEMORY_TEXT
  );
  const importedAt = new Date().toISOString();

  for (const memory of memories) {
    await db.runAsync(
      'INSERT OR REPLACE INTO memories (id, text, created_at) VALUES (?, ?, ?)',
      memory.id,
      memory.text,
      importedAt
    );
  }

  await db.runAsync(
    'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
    'seeded',
    '1'
  );

  if (legacy) {
    await legacyStorage.clear();
  }
}
