'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { Logo } from '@/components/common/logo';

const NAV_ITEMS = [
  { href: '/accueil', label: 'Accueil' },
  { href: '/rdv', label: 'RDV' },
  { href: '/messages', label: 'Messages' },
  { href: '/profil', label: 'Profil' },
] as const;

/**
 * Header sportif partagé : logo + nav inline (md+) + boutons Notifs/Profil.
 * Utilisé par le shell sportif et par /messages.
 *
 * Sticky top-0, visible à toutes tailles. La nav inline ne s'affiche qu'à md+.
 */
export function SportifDesktopHeader({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname();
  const activeTabHref = NAV_ITEMS.find(
    ({ href }) => pathname === href || (pathname?.startsWith(`${href}/`) ?? false),
  )?.href;

  return (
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
            const showMsgBadge = href === '/messages' && unreadCount > 0;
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
                <span className="relative">
                  {label}
                  {showMsgBadge && (
                    <span className="bg-danger absolute -top-1.5 -right-3 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white tabular-nums">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </span>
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
  );
}
