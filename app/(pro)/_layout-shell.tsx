'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Home, MessageCircle, TrendingUp, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { ProDesktopNav, type LayoutProInfo } from '@/components/pro/pro-desktop-nav';

export type { LayoutProInfo };

const MOBILE_NAV: ReadonlyArray<{ href: string; label: string; icon: LucideIcon }> = [
  { href: '/dashboard', label: 'Bord', icon: Home },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
  { href: '/clients', label: 'Athlètes', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/revenus', label: 'Revenus', icon: TrendingUp },
];

export function ProLayoutShell({
  children,
  pro,
  unreadCount = 0,
}: {
  children: React.ReactNode;
  pro: LayoutProInfo | null;
  unreadCount?: number;
}) {
  const pathname = usePathname();

  const activeMobileHref = MOBILE_NAV.find(
    ({ href }) => pathname === href || (pathname?.startsWith(`${href}/`) ?? false),
  )?.href;

  return (
    <div className="flex min-h-screen flex-col lg:pl-60">
      <ProDesktopNav pro={pro} unreadCount={unreadCount} />

      <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </main>

      <nav
        className="border-border/60 bg-background/85 pb-safe fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md md:hidden"
        aria-label="Navigation mobile"
      >
        <div className="mx-auto flex h-20 max-w-[480px] items-stretch px-2">
          {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
            const isActive = href === activeMobileHref;
            const showBadge = href === '/messages' && unreadCount > 0;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex flex-1 flex-col items-center justify-center gap-1 pt-3 pb-3"
              >
                {isActive && (
                  <motion.span
                    layoutId="pro-tab-indicator"
                    aria-hidden="true"
                    className="bg-accent-gold absolute top-0 h-[3px] w-10 rounded-b-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.span
                  animate={isActive ? { y: -1, scale: 1.05 } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'relative flex flex-col items-center gap-0.5 transition-colors',
                    isActive ? 'text-accent-gold' : 'text-text-tertiary',
                  )}
                >
                  <span className="relative">
                    <Icon size={22} strokeWidth={isActive ? 2 : 1.75} />
                    {showBadge && (
                      <span className="bg-danger ring-background absolute -top-1 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white tabular-nums ring-2">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-medium">{label}</span>
                </motion.span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
