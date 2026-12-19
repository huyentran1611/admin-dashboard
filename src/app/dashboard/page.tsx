'use client';

import { AdminGate } from '@/components/admin-gate';
import { DashboardView } from '@/features/dashboard/dashboard-view';
import { SyncNowButton } from '@/features/sync/components/sync-now-button';

export default function DashboardPage() {
  return (
    <AdminGate>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <SyncNowButton />
        </div>
        <DashboardView />
      </div>
    </AdminGate>
  );
}
