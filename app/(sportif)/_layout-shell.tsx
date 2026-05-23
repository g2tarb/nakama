'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Calendar, Home, MessageCircle, Search, User } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { Logo } from '@/components/common/logo';
import { PageTransition } from '@/components/common/page-transition';

const NAV_ITEMS = [
  { href: '/accueil', label: 'Accueil', icon: Home },
  { href: '/recherche', label: 'Recherche', icon: Search },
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
      <header className="border-border bg-background/80 sticky top-0 z-40 h-14 border-b backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[480px] items-center gap-6 px-4 md:max-w-[1080px]">
          <Link href="/accueil" aria-label="Accueil Nakama" className="flex items-center">
            <Logo size="md" priority />
          </Link>
          <nav
            className="hidden flex-1 items-center justify-center gap-7 md:flex"
            aria-label="Navigation principale"
          >
            {NAV_ITEMS.map(({ href, label }) => {
              const isActive = href === activeTabHref;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative py-1 text-[14px] font-medium transition-colors',
                    isActive
                      ? 'text-accent-gold'
                      : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="sportif-desktop-nav-indicator"
                      aria-hidden="true"
                      className="bg-accent-gold absolute right-0 -bottom-1 left-0 h-[2px] rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="text-text-secondary hover:text-text-primary hover:bg-surface relative flex h-9 w-9 items-center justify-center rounded-full transition-colors active:translate-y-px"
            >
              <Bell size={18} />
            </Link>
            <Link
              href="/profil"
              aria-label="Mon profil"
              className="ring-border hover:ring-accent-muted flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ring-1 transition-all active:translate-y-px"
              style={{
                background: 'linear-gradient(135deg,#262626,#131313)',
                color: 'rgba(229,181,71,0.6)',
              }}
            >
              EY
            </Link>
          </div>
        </div>
      </header>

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
