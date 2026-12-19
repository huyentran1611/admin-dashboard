'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminGate } from '@/components/admin-gate';
import { ArticleDetailView } from '@/features/articles/article-detail';

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  return (
    <AdminGate>
      <div className="space-y-4">
        <Link href="/articles" className="text-sm text-emerald-700 hover:underline">
          &larr; All articles
        </Link>
        <ArticleDetailView id={id} />
      </div>
    </AdminGate>
  );
}
