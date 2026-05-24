'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Calendar,
  CreditCard,
  LayoutDashboard,
  MessageCircle,
  Settings,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn, getSpecialiteLabel } from '@/lib/utils';
import { Logo } from '@/components/common/logo';

export type LayoutProInfo = {
  prenom: string;
  nom: string;
  specialite: string;
  photoUrl: string | null;
};

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

type SidebarItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const SIDEBAR_ITEMS: ReadonlyArray<SidebarItem> = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
  { href: '/clients', label: 'Mes athlètes', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/cartes-services', label: 'Cartes de service', icon: CreditCard },
  { href: '/revenus', label: 'Revenus', icon: TrendingUp },
  { href: '/parametres', label: 'Réglages', icon: Settings },
];

const DESKTOP_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/dashboard', label: 'Bord' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/clients', label: 'Athlètes' },
  { href: '/messages', label: 'Messages' },
  { href: '/revenus', label: 'Revenus' },
];

/**
 * Nav desktop pro partagée : sidebar fixée (lg+) + header sticky avec nav
 * inline (md à lg). Utilisée par le shell pro et par /messages.
 *
 * À monter dans un wrapper qui applique `lg:pl-60` pour compenser la
 * sidebar fixée.
 */
export function ProDesktopNav({
  pro,
  unreadCount = 0,
}: {
  pro: LayoutProInfo | null;
  unreadCount?: number;
}) {
  const pathname = usePathname();

  const specLabel = pro ? getSpecialiteLabel(pro.specialite as never) : 'Pro';
  const photoSrc = pro?.photoUrl ?? FALLBACK_PHOTO;
  const prenom = pro?.prenom ?? 'Toi';
  const nom = pro?.nom ?? '';

  const activeDesktopHref = DESKTOP_NAV.find(
    ({ href }) => pathname === href || (pathname?.startsWith(`${href}/`) ?? false),
  )?.href;

  return (
    <>
      <aside
        className="border-border/60 fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r lg:flex"
        style={{ background: 'var(--color-sidebar)' }}
      >
        <div className="border-border/60 flex items-center gap-2.5 border-b px-5 py-5">
          <Link
            href="/dashboard"
            aria-label="Tableau de bord"
            className="flex items-center"
          >
            <Logo size="md" priority />
          </Link>
          <span className="text-text-tertiary ml-auto text-[10px] font-semibold tracking-[0.08em] uppercase">
            Pro
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
          {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || (pathname?.startsWith(`${href}/`) ?? false);
            const showMsgBadge = href === '/messages' && unreadCount > 0;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'group/item relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors',
                  isActive
                    ? 'text-accent-gold'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="pro-sidebar-active"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: 'var(--color-accent-gold-wash)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon size={17} className="relative z-10" strokeWidth={1.75} />
                <span className="relative z-10 flex-1">{label}</span>
                {showMsgBadge && (
                  <span className="bg-danger relative z-10 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-border/60 border-t p-3">
          <Link
            href="/parametres"
            className="bg-card hover:bg-surface-elevated flex items-center gap-2.5 rounded-[10px] p-2.5 transition-colors"
          >
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
              <Image
                src={photoSrc}
                alt={prenom}
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-text-primary truncate text-[13px] font-semibold">
                {prenom} {nom}
              </div>
              <div className="text-text-tertiary truncate text-[11px]">{specLabel}</div>
            </div>
          </Link>
        </div>
      </aside>

      <header className="border-border/60 bg-background/85 sticky top-0 z-40 flex h-14 items-center gap-6 border-b px-4 backdrop-blur-md lg:hidden">
        <Link
          href="/dashboard"
          aria-label="Tableau de bord"
          className="flex items-center"
        >
          <Logo size="md" priority />
        </Link>
        <nav
          className="hidden flex-1 items-center justify-center gap-6 md:flex"
          aria-label="Navigation principale"
        >
          {DESKTOP_NAV.map(({ href, label }) => {
            const isActive = href === activeDesktopHref;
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
                    layoutId="pro-desktop-nav-indicator"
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
            href="/dashboard"
            aria-label="Demandes en attente"
            className="text-text-secondary hover:text-text-primary hover:bg-card relative flex h-9 w-9 items-center justify-center rounded-full transition-colors"
          >
            <Bell size={17} />
          </Link>
          <Link
            href="/parametres"
            aria-label="Mon profil"
            className="ring-border hover:ring-accent-muted flex h-8 w-8 items-center justify-center rounded-full ring-1 transition-all"
          >
            <span className="sr-only">Profil</span>
            <User size={15} className="text-text-secondary" />
          </Link>
        </div>
      </header>
    </>
  );
}
