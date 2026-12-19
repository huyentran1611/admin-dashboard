import Link from 'next/link';
import { StatusBadge } from '@/components/status-badge';
import { formatDate } from '@/lib/format';
import type { Article } from '@/types/api';

export function ArticlesTable({ articles }: { articles: Article[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2 pr-4">Title</th>
            <th className="pr-4">URL</th>
            <th className="pr-4">Status</th>
            <th className="pr-4">Last crawled</th>
            <th>Last synced</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article.id} className="border-t border-slate-100">
              <td className="max-w-xs py-2 pr-4">
                <Link href={`/articles/${article.id}`} className="font-medium text-emerald-700 hover:underline">
                  {article.title}
                </Link>
              </td>
              <td className="max-w-[14rem] truncate pr-4">
                <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:underline">
                  {article.url}
                </a>
              </td>
              <td className="pr-4">
                <StatusBadge status={article.status} />
              </td>
              <td className="pr-4">{formatDate(article.lastCrawledAt)}</td>
              <td>{formatDate(article.lastSyncedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
