'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getDashboardStats } from '@/lib/api';
import { clearAdminToken, setAdminToken } from '@/lib/auth';
import { config } from '@/lib/config';
import { toUserMessage } from '@/lib/errors';

export default function LoginPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const demoToken = config.demoAdminToken();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError(null);
    setAdminToken(token.trim());
    try {
      await getDashboardStats(); // an admin-only endpoint: proves the token works
      router.replace('/dashboard');
    } catch (err) {
      clearAdminToken();
      setError(toUserMessage(err));
    } finally {
      setChecking(false);
    }
  }

  return (
    <Card className="mx-auto mt-10 max-w-sm">
      <CardHeader>
        <h1 className="text-lg font-semibold">Admin login</h1>
        <p className="text-sm text-slate-500">Enter the admin API token. It is kept for this browser session only.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-sm" htmlFor="token">
            Admin token
          </label>
          <Input id="token" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} required />
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          {demoToken && (
            <Button type="button" variant="outline" className="w-full" onClick={() => setToken(demoToken)}>
              Admin
            </Button>
          )}
          <Button type="submit" disabled={checking || !token.trim()} className="w-full">
            {checking ? 'Checking...' : 'Log in'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
