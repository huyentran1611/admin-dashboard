'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { getConversation, sendMessage } from '@/lib/api';
import { toUserMessage } from '@/lib/errors';
import type { ChatMessage, Conversation } from '@/types/api';

const STORAGE_KEY = 'optibot-conversation-id';

/** State of the chat page: the open conversation, its messages, sending with retry, New Chat and reopening. */
export function useChat() {
  const queryClient = useQueryClient();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null); // the question that failed, kept for "Try again"
  const [loadingConversation, setLoadingConversation] = useState(false);

  const show = useCallback((conversation: Conversation) => {
    setMessages(conversation.messages);
    setConversationId(conversation.id);
    window.localStorage.setItem(STORAGE_KEY, conversation.id);
  }, []);

  const open = useCallback(
    async (id: string) => {
      setLoadingConversation(true);
      setError(null);
      setPending(null);
      try {
        show(await getConversation(id));
      } catch (err) {
        window.localStorage.removeItem(STORAGE_KEY);
        setError(toUserMessage(err));
      } finally {
        setLoadingConversation(false);
      }
    },
    [show],
  );

  // resume the conversation that was open before a reload
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    let cancelled = false;
    getConversation(saved)
      .then((conversation) => {
        if (!cancelled) show(conversation);
      })
      .catch(() => window.localStorage.removeItem(STORAGE_KEY));
    return () => {
      cancelled = true;
    };
  }, [show]);

  const mutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: (reply) => {
      setMessages((current) => [...current, { role: 'assistant', content: reply.answer, sources: reply.sources }]);
      setConversationId(reply.conversationId);
      window.localStorage.setItem(STORAGE_KEY, reply.conversationId);
      setPending(null);
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err, variables) => {
      setError(toUserMessage(err));
      setPending(variables.message);
    },
  });

  const send = useCallback(
    (text: string) => {
      const message = text.trim();
      if (!message || mutation.isPending) return;
      setError(null);
      setMessages((current) => [...current, { role: 'user', content: message, sources: [] }]);
      mutation.mutate({ conversationId, message });
    },
    [conversationId, mutation],
  );

  /** Sends the failed question again without adding a second copy of it to the list. */
  const retry = useCallback(() => {
    if (!pending || mutation.isPending) return;
    setError(null);
    mutation.mutate({ conversationId, message: pending });
  }, [conversationId, mutation, pending]);

  const newChat = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setConversationId(null);
    setMessages([]);
    setError(null);
    setPending(null);
  }, []);

  return {
    conversationId,
    messages,
    error,
    canRetry: pending !== null,
    isSending: mutation.isPending,
    loadingConversation,
    send,
    retry,
    newChat,
    open,
  };
}
