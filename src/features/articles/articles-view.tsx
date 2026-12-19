'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/state';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';
import { listArticles } from '@/lib/api';
import { config } from '@/lib/config';
import { toUserMessage } from '@/lib/errors';
import type { ArticleStatus } from '@/types/api';
import { ArticlesTable } from './articles-table';

export function ArticlesView() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ArticleStatus | ''>('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim(), config.searchDebounceMs());
  const limit = config.pageSize();

  const query = useQuery({
    queryKey: ['articles', { page, limit, search: debouncedSearch, status }],
    queryFn: () => listArticles({ page, limit, search: debouncedSearch, status: status || undefined }),
    placeholderData: keepPreviousData,
  });

  return (
    <Card>
      <CardContent className="space-y-3 pt-4">
        <div className="flex flex-wrap gap-3">
          <Input
            aria-label="Search articles"
            placeholder="Search by title..."
            className="max-w-xs"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            aria-label="Filter by status"
            className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ArticleStatus | '');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="updated">Updated</option>
            <option value="unchanged">Unchanged</option>
          </select>
        </div>

        {query.isPending ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorState message={toUserMessage(query.error)} onRetry={() => void query.refetch()} />
        ) : query.data.items.length === 0 ? (
          <EmptyState message="No articles match your search." />
        ) : (
          <>
            <ArticlesTable articles={query.data.items} />
            <Pagination page={page} limit={limit} total={query.data.total} onPage={setPage} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
