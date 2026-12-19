'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/state';
import { Card, CardContent } from '@/components/ui/card';
import { getSyncHistory } from '@/lib/api';
import { config } from '@/lib/config';
import { toUserMessage } from '@/lib/errors';
import { SyncTable } from './sync-table';

export function SyncHistory() {
  const [page, setPage] = useState(1);
  const limit = config.pageSize();
  const query = useQuery({ queryKey: ['sync-history', page, limit], queryFn: () => getSyncHistory(page, limit), placeholderData: keepPreviousData });

  return (
    <Card>
      <CardContent className="pt-4">
        {query.isPending ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorState message={toUserMessage(query.error)} onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState message="No synchronization has run yet." />
        ) : (
          <>
            <SyncTable jobs={query.data.items} />
            <Pagination page={page} limit={limit} total={query.data.total} onPage={setPage} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
