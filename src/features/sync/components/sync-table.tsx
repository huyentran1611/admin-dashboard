import { StatusBadge } from '@/components/status-badge';
import { formatDate, formatDuration } from '@/lib/format';
import type { SyncJob } from '@/types/api';

export function SyncTable({ jobs }: { jobs: SyncJob[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2 pr-4">Started</th>
            <th className="pr-4">Status</th>
            <th className="pr-4">Trigger</th>
            <th className="pr-4">Added</th>
            <th className="pr-4">Updated</th>
            <th className="pr-4">Skipped</th>
            <th className="pr-4">Duration</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-t border-slate-100">
              <td className="py-2 pr-4">{formatDate(job.startedAt)}</td>
              <td className="pr-4">
                <StatusBadge status={job.status} />
              </td>
              <td className="pr-4">{job.trigger}</td>
              <td className="pr-4">{job.addedCount}</td>
              <td className="pr-4">{job.updatedCount}</td>
              <td className="pr-4">{job.skippedCount}</td>
              <td className="pr-4">{formatDuration(job.startedAt, job.completedAt)}</td>
              <td className="max-w-xs truncate text-red-700" title={job.errorMessage ?? undefined}>
                {job.errorMessage ?? ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
