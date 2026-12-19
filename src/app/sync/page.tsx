'use client';

import { AdminGate } from '@/components/admin-gate';
import { SyncHistory } from '@/features/sync/components/sync-history';
import { SyncNowButton } from '@/features/sync/components/sync-now-button';

export default function SyncPage() {
  return (
    <AdminGate>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-semibold">Sync history</h1>
          <SyncNowButton />
        </div>
        <SyncHistory />
      </div>
    </AdminGate>
  );
}
