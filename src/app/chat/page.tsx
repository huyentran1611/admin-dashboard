import { ChatPanel } from '@/features/chat/components/chat-panel';

export default function ChatPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Chat with OptiBot</h1>
      <ChatPanel />
    </div>
  );
}
