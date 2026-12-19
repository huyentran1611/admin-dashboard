'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { useSync } from '../use-sync';

export function SyncNowButton() {
  const sync = useSync();
  const busy = sync.running || sync.starting;

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-3">
        {sync.job && <StatusBadge status={sync.job.status} />}
        <Button onClick={sync.start} disabled={busy}>
          <RefreshCw className={busy ? 'size-4 animate-spin' : 'size-4'} />
          {busy ? 'Syncing...' : 'Sync now'}
        </Button>
      </div>
      {sync.notice && <p className="text-xs text-amber-700">{sync.notice}</p>}
      {sync.error && (
        <p role="alert" className="text-xs text-red-700">
          {sync.error}
        </p>
      )}
    </div>
  );
}
