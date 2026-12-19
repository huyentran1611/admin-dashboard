import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/format';
import type { DashboardStats } from '@/types/api';

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

export function StatsCards({ stats }: { stats: DashboardStats }) {
  const { articles, lastSync } = stats;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total articles" value={articles.total} />
        <Stat label="New" value={articles.new} />
        <Stat label="Updated" value={articles.updated} />
        <Stat label="Skipped (unchanged)" value={articles.unchanged} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Last sync</CardTitle>
        </CardHeader>
        <CardContent>
          {lastSync ? (
            <p className="flex flex-wrap items-center gap-3 text-sm">
              <StatusBadge status={lastSync.status} />
              <span>{formatDate(lastSync.startedAt)}</span>
              <span className="text-slate-500">
                added {lastSync.addedCount}, updated {lastSync.updatedCount}, skipped {lastSync.skippedCount}
              </span>
              {lastSync.errorMessage && <span className="text-red-700">{lastSync.errorMessage}</span>}
            </p>
          ) : (
            <p className="text-sm text-slate-500">No synchronization has run yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
