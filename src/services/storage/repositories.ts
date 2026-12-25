import { getDatabase } from '@/services/storage/database';
import type {
  ChatMessage,
  Conversation,
  ConversationSummary,
  Memory,
} from '@/types';

type MemoryRow = {
  id: string;
  text: string;
};

type ConversationRow = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  preview: string | null;
};

type ChatMessageRow = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  created_at: string;
};

function normalizePreview(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite<T>(operation: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(operation, operation);
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export const memoryStorage = {
  async getAll(): Promise<Memory[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<MemoryRow>(
      'SELECT id, text FROM memories ORDER BY created_at DESC, rowid ASC'
    );
    return rows.map(row => ({ id: row.id, text: row.text }));
  },

  async insert(memory: Memory): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT OR REPLACE INTO memories (id, text, created_at) VALUES (?, ?, ?)',
      memory.id,
      memory.text,
      new Date().toISOString()
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM memories WHERE id = ?', id);
  },
};

export const conversationStorage = {
  async getAll(): Promise<ConversationSummary[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ConversationRow>(
      `SELECT
        c.id,
        c.title,
        c.created_at,
        c.updated_at,
        COALESCE((
          SELECT m.text
          FROM chat_messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC, m.rowid DESC
          LIMIT 1
        ), '') AS preview
      FROM conversations c
      ORDER BY c.updated_at DESC, c.rowid DESC`
    );
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      preview: normalizePreview(row.preview ?? ''),
    }));
  },

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ChatMessageRow>(
      `SELECT id, role, text, created_at
      FROM chat_messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC, rowid ASC`,
      conversationId
    );
    return rows.map(row => ({
      id: row.id,
      role: row.role,
      text: row.text,
      createdAt: row.created_at,
    }));
  },

  create(conversation: Conversation, firstMessage: ChatMessage): Promise<void> {
    return enqueueWrite(async () => {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)',
          conversation.id,
          conversation.title,
          conversation.createdAt,
          conversation.updatedAt
        );
        await db.runAsync(
          `INSERT INTO chat_messages (id, conversation_id, role, text, created_at)
          VALUES (?, ?, ?, ?, ?)`,
          firstMessage.id,
          conversation.id,
          firstMessage.role,
          firstMessage.text,
          firstMessage.createdAt
        );
      });
    });
  },

  appendMessage(conversationId: string, message: ChatMessage): Promise<void> {
    return enqueueWrite(async () => {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO chat_messages (id, conversation_id, role, text, created_at)
          VALUES (?, ?, ?, ?, ?)`,
          message.id,
          conversationId,
          message.role,
          message.text,
          message.createdAt
        );
        await db.runAsync(
          'UPDATE conversations SET updated_at = ? WHERE id = ?',
          message.createdAt,
          conversationId
        );
      });
    });
  },

  remove(conversationId: string): Promise<void> {
    return enqueueWrite(async () => {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'DELETE FROM chat_messages WHERE conversation_id = ?',
          conversationId
        );
        await db.runAsync('DELETE FROM conversations WHERE id = ?', conversationId);
      });
    });
  },
};
