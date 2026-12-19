'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { clearAdminToken, useAdminToken } from '@/lib/auth';
import { cn } from '@/lib/utils';

const links = [
  { href: '/chat', label: 'Chat', admin: false },
  { href: '/dashboard', label: 'Dashboard', admin: true },
  { href: '/articles', label: 'Articles', admin: true },
  { href: '/sync', label: 'Sync', admin: true },
];

export function Nav() {
  const pathname = usePathname();
  const token = useAdminToken();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/chat" className="font-semibold text-emerald-700">
          OptiBot
        </Link>
        <nav className="flex flex-1 gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn('rounded-md px-3 py-1.5 hover:bg-slate-100', pathname.startsWith(link.href) && 'bg-slate-100 font-medium')}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        {token ? (
          <Button variant="ghost" size="sm" onClick={clearAdminToken}>
            Log out
          </Button>
        ) : (
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Admin login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
