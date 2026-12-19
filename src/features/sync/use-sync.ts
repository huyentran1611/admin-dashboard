'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { getSyncStatus, triggerSync } from '@/lib/api';
import { config } from '@/lib/config';
import { errorStatus, toUserMessage } from '@/lib/errors';

/** Sync state with polling while a job runs; refreshes dashboard, history and articles when it ends. */
export function useSync() {
  const queryClient = useQueryClient();

  const status = useQuery({
    queryKey: ['sync-status'],
    queryFn: getSyncStatus,
    refetchInterval: (query) => (query.state.data?.running ? config.syncPollMs() : false),
  });

  const trigger = useMutation({
    mutationFn: triggerSync,
    // a 409 means a job is already running: start following it instead of failing
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sync-status'] }),
  });

  const running = status.data?.running ?? false;
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !running) {
      for (const key of ['dashboard', 'sync-history', 'articles']) void queryClient.invalidateQueries({ queryKey: [key] });
    }
    wasRunning.current = running;
  }, [running, queryClient]);

  const conflict = errorStatus(trigger.error) === 409;
  return {
    running,
    job: status.data?.job ?? null,
    start: () => trigger.mutate(),
    starting: trigger.isPending,
    notice: conflict ? 'A synchronization is already running; following it.' : null,
    error: trigger.isError && !conflict ? toUserMessage(trigger.error) : status.isError ? toUserMessage(status.error) : null,
  };
}
