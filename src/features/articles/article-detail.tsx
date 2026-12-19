'use client';

import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { ErrorState, LoadingState } from '@/components/state';
import { Markdown } from '@/components/markdown';
import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { getArticle } from '@/lib/api';
import { toUserMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';

export function ArticleDetailView({ id }: { id: string }) {
  const query = useQuery({ queryKey: ['article', id], queryFn: () => getArticle(id) });

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={toUserMessage(query.error)} onRetry={() => void query.refetch()} />;

  const article = query.data;
  return (
    <Card>
      <CardContent className="space-y-4 pt-4">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">{article.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <StatusBadge status={article.status} />
            <span>Last crawled {formatDate(article.lastCrawledAt)}</span>
            <span>Last synced {formatDate(article.lastSyncedAt)}</span>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
              Open original <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
        {article.content ? <Markdown>{article.content}</Markdown> : <p className="text-sm text-slate-500">The stored Markdown is not available.</p>}
      </CardContent>
    </Card>
  );
}
