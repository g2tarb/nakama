'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  Home,
  LayoutDashboard,
  MessageCircle,
  Search,
  TrendingUp,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

type Item = { href: string; label: string; icon: LucideIcon };

const SPORTIF_ITEMS: Item[] = [
  { href: '/accueil', label: 'Accueil', icon: Home },
  { href: '/accueil?sport=fitness', label: 'Recherche', icon: Search },
  { href: '/rdv', label: 'RDV', icon: Calendar },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profil', label: 'Profil', icon: User },
];

const PRO_ITEMS: Item[] = [
  { href: '/dashboard', label: 'Bord', icon: LayoutDashboard },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
  { href: '/clients', label: 'Athlètes', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/revenus', label: 'Revenus', icon: TrendingUp },
];

/**
 * Bottom nav mobile partagée — utilisée par les pages qui n'ont pas leur
 * propre layout-shell (ex. /messages au top-level).
 */
export function MobileBottomNav({
  role,
  unreadCount = 0,
}: {
  role: 'sportif' | 'pro' | null;
  unreadCount?: number;
}) {
  const pathname = usePathname();
  if (!role) return null;

  const items = role === 'pro' ? PRO_ITEMS : SPORTIF_ITEMS;
  const activeHref = items.find(
    ({ href }) => pathname === href || (pathname?.startsWith(`${href}/`) ?? false),
  )?.href;

  return (
    <nav
      className="border-border bg-background/85 pb-safe fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md md:hidden"
      aria-label="Navigation mobile"
    >
      <div className="mx-auto flex h-20 max-w-[480px] items-stretch px-2">
        {items.map(({ href, label, icon: Icon }) => {
          const isActive = href === activeHref;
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
                  layoutId={`bottom-nav-indicator-${role}`}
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
  );
}
