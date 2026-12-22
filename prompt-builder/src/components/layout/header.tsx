'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SITE } from '@/lib/site';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const NAV = [
  { href: '/builder', label: 'Builder' },
  { href: '/templates', label: 'Templates' },
  { href: '/library', label: 'Saved' },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b">
      <div className="carbonless-page app-navigation">
        <Link
          href="/"
          className="focus-visible:ring-ring flex items-center justify-center gap-2 rounded-md font-semibold focus-visible:ring-2 focus-visible:outline-none max-sm:min-w-11 pointer-coarse:min-w-11"
        >
          <Logo className="size-7" />
          <span className="sr-only sm:not-sr-only">{SITE.name}</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'hover:text-foreground focus-visible:ring-ring rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  active ? 'bg-accent text-foreground' : 'text-muted-foreground',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
