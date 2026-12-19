'use client';

import { useEffect, useRef } from 'react';
import { Markdown } from '@/components/markdown';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/types/api';

export function MessageList({ messages, isSending }: { messages: ChatMessage[]; isSending: boolean }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isSending]);

  if (messages.length === 0 && !isSending) {
    return (
      <p className="py-16 text-center text-sm text-slate-500">
        Ask OptiBot about OptiSigns, for example &quot;How do I add a YouTube video?&quot;
      </p>
    );
  }

  return (
    <ul className="space-y-4" aria-label="Conversation">
      {messages.map((message, index) => (
        <li key={index} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
          <div
            className={cn(
              'max-w-[85%] rounded-lg px-4 py-2',
              message.role === 'user' ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white',
            )}
          >
            {message.role === 'user' ? <p className="whitespace-pre-wrap text-sm">{message.content}</p> : <Markdown>{message.content}</Markdown>}
            {message.sources.length > 0 && (
              <div className="mt-3 border-t border-slate-200 pt-2 text-xs">
                <p className="font-medium text-slate-500">Sources</p>
                <ul className="mt-1 space-y-1">
                  {message.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </li>
      ))}
      {isSending && (
        <li className="text-sm text-slate-500" role="status">
          OptiBot is answering...
        </li>
      )}
      <div ref={end} />
    </ul>
  );
}
