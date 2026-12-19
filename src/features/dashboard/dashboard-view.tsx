'use client';

import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, LoadingState } from '@/components/state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDashboardStats } from '@/lib/api';
import { toUserMessage } from '@/lib/errors';
import { SyncTable } from '@/features/sync/components/sync-table';
import { StatsCards } from './stats-cards';

export function DashboardView() {
  const query = useQuery({ queryKey: ['dashboard'], queryFn: getDashboardStats });

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={toUserMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-4">
      <StatsCards stats={query.data} />
      <Card>
        <CardHeader>
          <CardTitle>Recent syncs</CardTitle>
        </CardHeader>
        <CardContent>
          {query.data.recentSyncs.length === 0 ? <EmptyState message="No synchronization has run yet." /> : <SyncTable jobs={query.data.recentSyncs} />}
        </CardContent>
      </Card>
    </div>
  );
}
