'use client';

import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, LoadingState } from '@/components/state';
import { listConversations } from '@/lib/api';
import { toUserMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';

export function ConversationList({ activeId, onOpen }: { activeId: string | null; onOpen: (id: string) => void }) {
  const query = useQuery({ queryKey: ['conversations'], queryFn: listConversations });

  if (query.isPending) return <LoadingState label="Loading conversations..." />;
  if (query.isError) return <ErrorState message={toUserMessage(query.error)} onRetry={() => void query.refetch()} />;
  if (query.data.length === 0) return <EmptyState message="No conversations yet." />;

  return (
    <ul className="space-y-1" aria-label="Past conversations">
      {query.data.map((conversation) => (
        <li key={conversation.id}>
          <button
            type="button"
            onClick={() => onOpen(conversation.id)}
            className={cn(
              'w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100',
              conversation.id === activeId && 'bg-slate-100 font-medium',
            )}
          >
            <span className="line-clamp-2">{conversation.preview ?? 'Untitled conversation'}</span>
            <span className="block text-xs text-slate-400">{new Date(conversation.updatedAt).toLocaleString()}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
