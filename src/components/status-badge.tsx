import { Badge, type Tone } from '@/components/ui/badge';
import type { ArticleStatus, SyncStatus } from '@/types/api';

const tones: Record<ArticleStatus | SyncStatus, Tone> = {
  new: 'green',
  updated: 'blue',
  unchanged: 'gray',
  running: 'amber',
  success: 'green',
  failed: 'red',
};

export function StatusBadge({ status }: { status: ArticleStatus | SyncStatus }) {
  return <Badge tone={tones[status]}>{status}</Badge>;
}
