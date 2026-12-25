import { useCallback, useEffect, useRef, useState } from 'react';

import { useLanguage } from '@/i18n/LanguageProvider';
import { conversationStorage } from '@/services/storage/repositories';
import {
  type ChatMessage,
  type Conversation,
  type ConversationSummary,
} from '@/types';
import { confirmDestructive } from '@/utils/confirm';
import { uid } from '@/utils/uid';

const MAX_TITLE_LENGTH = 60;

function normalizePreview(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function deriveTitle(text: string, fallback: string): string {
  const normalized = normalizePreview(text);
  if (!normalized) return fallback;
  if (normalized.length <= MAX_TITLE_LENGTH) return normalized;
  return `${normalized.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`;
}

function withUpdatedSummary(
  conversations: ConversationSummary[],
  conversationId: string,
  updatedAt: string,
  preview: string
): ConversationSummary[] {
  const existing = conversations.find(item => item.id === conversationId);
  if (!existing) return conversations;
  const updated: ConversationSummary = {
    ...existing,
    updatedAt,
    preview: normalizePreview(preview),
  };
  return [updated, ...conversations.filter(item => item.id !== conversationId)];
}

export function useChatHistory() {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [ready, setReady] = useState(false);
  const activeIdRef = useRef<string | null>(null);
  const requestSeqRef = useRef(0);
  const messageCacheRef = useRef<Map<string, ChatMessage[]>>(new Map());

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const stored = await conversationStorage.getAll();
        if (cancelled) return;
        setConversations(stored);

        const latest = stored[0];
        if (!latest) return;

        const loaded = await conversationStorage.getMessages(latest.id).catch(() => []);
        if (cancelled) return;
        messageCacheRef.current.set(latest.id, loaded);
        activeIdRef.current = latest.id;
        setActiveConversationId(latest.id);
        setMessages(loaded);
      } catch {
        // Start with a fresh chat if stored history cannot be read.
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const startNewChat = useCallback(() => {
    requestSeqRef.current += 1;
    activeIdRef.current = null;
    setActiveConversationId(null);
    setMessages([]);
    setLoadingConversation(false);
  }, []);

  const openConversation = useCallback(async (conversationId: string) => {
    const requestId = requestSeqRef.current + 1;
    requestSeqRef.current = requestId;
    const isSameConversation = conversationId === activeIdRef.current;
    const cached = messageCacheRef.current.get(conversationId);
    activeIdRef.current = conversationId;
    setActiveConversationId(conversationId);

    if (!isSameConversation) {
      setMessages(cached ?? []);
      setLoadingConversation(true);
    }

    try {
      const loaded = await conversationStorage.getMessages(conversationId);
      if (requestSeqRef.current !== requestId) return;
      const resolved = cached && cached.length > loaded.length ? cached : loaded;
      messageCacheRef.current.set(conversationId, resolved);
      setMessages(resolved);
    } catch (error) {
      if (requestSeqRef.current !== requestId) return;
      if (cached) {
        messageCacheRef.current.set(conversationId, cached);
        setMessages(cached);
      } else {
        if (!isSameConversation) setMessages([]);
        throw error;
      }
    } finally {
      if (requestSeqRef.current === requestId) setLoadingConversation(false);
    }
  }, []);

  const recordUserMessage = useCallback(
    (message: ChatMessage): string => {
      let conversationId = activeIdRef.current;

      if (!conversationId) {
        conversationId = uid();
        const conversation: Conversation = {
          id: conversationId,
          title: deriveTitle(message.text, t('chat.untitled')),
          createdAt: message.createdAt,
          updatedAt: message.createdAt,
        };
        activeIdRef.current = conversationId;
        setActiveConversationId(conversationId);
        const summary: ConversationSummary = {
          ...conversation,
          preview: normalizePreview(message.text),
        };
        setConversations(prev => [summary, ...prev.filter(item => item.id !== conversationId)]);
        void conversationStorage.create(conversation, message).catch(() => {});
      } else {
        const id = conversationId;
        setConversations(prev => {
          const existing = prev.find(item => item.id === id);
          if (!existing) {
            const now = message.createdAt;
            const summary: ConversationSummary = {
              id,
              title: deriveTitle(message.text, t('chat.untitled')),
              createdAt: now,
              updatedAt: now,
              preview: normalizePreview(message.text),
            };
            return [summary, ...prev];
          }
          return withUpdatedSummary(prev, id, message.createdAt, message.text);
        });
        void conversationStorage.appendMessage(id, message).catch(() => {});
      }

      const cached = messageCacheRef.current.get(conversationId) ?? [];
      messageCacheRef.current.set(conversationId, [...cached, message]);
      setMessages(prev => [...prev, message]);
      return conversationId;
    },
    [t]
  );

  const recordAssistantMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      if (activeIdRef.current === conversationId) {
        setMessages(prev => [...prev, message]);
      }
      const cached = messageCacheRef.current.get(conversationId) ?? [];
      messageCacheRef.current.set(conversationId, [...cached, message]);
      setConversations(prev =>
        withUpdatedSummary(prev, conversationId, message.createdAt, message.text)
      );
      void conversationStorage.appendMessage(conversationId, message).catch(() => {});
    },
    []
  );

  const removeConversation = useCallback(
    (conversationId: string) => {
      confirmDestructive(
        {
          title: t('chat.deleteConversationTitle'),
          message: t('chat.deleteConversationMessage'),
        },
        () => {
          setConversations(prev => prev.filter(item => item.id !== conversationId));
          messageCacheRef.current.delete(conversationId);
          if (activeIdRef.current === conversationId) {
            requestSeqRef.current += 1;
            activeIdRef.current = null;
            setActiveConversationId(null);
            setMessages([]);
            setLoadingConversation(false);
          }
          void conversationStorage.remove(conversationId).catch(() => {});
        }
      );
    },
    [t]
  );

  return {
    conversations,
    activeConversationId,
    messages,
    loadingConversation,
    ready,
    startNewChat,
    openConversation,
    removeConversation,
    recordUserMessage,
    recordAssistantMessage,
  };
}
