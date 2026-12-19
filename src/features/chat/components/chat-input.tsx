'use client';

import { SendHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ChatInput({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const [text, setText] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text);
    setText('');
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input aria-label="Message" placeholder="Type your question..." value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} />
      <Button type="submit" disabled={disabled || !text.trim()} aria-label="Send">
        <SendHorizontal className="size-4" />
        Send
      </Button>
    </form>
  );
}
