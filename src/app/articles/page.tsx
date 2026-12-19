'use client';

import { AdminGate } from '@/components/admin-gate';
import { ArticlesView } from '@/features/articles/articles-view';

export default function ArticlesPage() {
  return (
    <AdminGate>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Articles</h1>
        <ArticlesView />
      </div>
    </AdminGate>
  );
}
