'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LoadingState } from '@/components/state';
import { useAdminToken } from '@/lib/auth';

/** Admin pages render only with an admin token; without one the user is sent to /login. */
export function AdminGate({ children }: { children: ReactNode }) {
  const token = useAdminToken();
  const router = useRouter();

  useEffect(() => {
    if (token === null) router.replace('/login');
  }, [token, router]);

  if (!token) return <LoadingState label="Checking access..." />;
  return <>{children}</>;
}
