'use client';

import { Plus } from 'lucide-react';
import { ErrorState, LoadingState } from '@/components/state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAdminToken } from '@/lib/auth';
import { useChat } from '../use-chat';
import { ChatInput } from './chat-input';
import { ConversationList } from './conversation-list';
import { MessageList } from './message-list';

export function ChatPanel() {
  const chat = useChat();
  const isAdmin = !!useAdminToken(); // the list shows every visitor's chats, so only the admin gets it

  return (
    <div className="grid gap-4 md:grid-cols-[260px_1fr]">
      <aside className="space-y-3">
        <Button onClick={chat.newChat} variant="outline" className="w-full">
          <Plus className="size-4" />
          New Chat
        </Button>
        {isAdmin && <ConversationList activeId={chat.conversationId} onOpen={(id) => void chat.open(id)} />}
      </aside>

      <Card className="flex min-h-[28rem] flex-col p-4">
        <div className="flex-1 overflow-y-auto pb-4">
          {chat.loadingConversation ? <LoadingState label="Loading conversation..." /> : <MessageList messages={chat.messages} isSending={chat.isSending} />}
        </div>
        {chat.error && (
          <div className="mb-3 rounded-md bg-red-50">
            <ErrorState message={chat.error} onRetry={chat.canRetry ? chat.retry : undefined} />
          </div>
        )}
        <ChatInput onSend={chat.send} disabled={chat.isSending || chat.loadingConversation} />
      </Card>
    </div>
  );
}
