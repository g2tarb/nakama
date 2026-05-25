'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Home, MessageCircle, User } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { PageTransition } from '@/components/common/page-transition';
import { SportifDesktopHeader } from '@/components/sportif/sportif-desktop-header';

const NAV_ITEMS = [
  { href: '/accueil', label: 'Accueil', icon: Home },
  { href: '/rdv', label: 'RDV', icon: Calendar },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profil', label: 'Profil', icon: User },
] as const;

export function SportifLayoutShell({
  children,
  unreadCount = 0,
}: {
  children: React.ReactNode;
  unreadCount?: number;
}) {
  const pathname = usePathname();
  const activeIndex = NAV_ITEMS.findIndex(
    ({ href }) => pathname === href || (pathname?.startsWith(`${href}/`) ?? false),
  );
  const activeTabHref = activeIndex >= 0 ? NAV_ITEMS[activeIndex]?.href : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SportifDesktopHeader unreadCount={unreadCount} />

      <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <PageTransition>{children}</PageTransition>
      </main>

      <nav className="border-border bg-background/85 pb-safe fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md md:hidden">
        <div className="mx-auto flex h-20 max-w-[480px] items-stretch px-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = href === activeTabHref;
            const showBadge = href === '/messages' && unreadCount > 0;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className="group/tab relative flex flex-1 flex-col items-center justify-center gap-1 pt-3 pb-3"
              >
                {isActive && (
                  <motion.span
                    layoutId="sportif-tab-indicator"
                    aria-hidden="true"
                    className="bg-accent-gold absolute top-0 h-[3px] w-10 rounded-b-full"
                    transition={{
                      type: 'spring',
                      stiffness: 380,
                      damping: 30,
                    }}
                  />
                )}
                <motion.span
                  animate={isActive ? { y: -1, scale: 1.05 } : { y: 0, scale: 1 }}
                  transition={{
                    duration: 0.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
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
