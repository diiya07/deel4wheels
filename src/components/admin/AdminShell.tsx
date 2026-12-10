'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  CarFront,
  ClipboardList,
  ExternalLink,
  FileText,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldAlert,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import type { AdminRole } from '@prisma/client';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

interface AdminNavItem {
  href: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: AdminRole[];
}

const NAV_ITEMS: AdminNavItem[] = [
  { href: '/admin', labelKey: 'navDashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
  { href: '/admin/enquiries', labelKey: 'navEnquiries', icon: ClipboardList, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
  { href: '/admin/groups', labelKey: 'navGroups', icon: CarFront, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
  { href: '/admin/interests', labelKey: 'navInterests', icon: UserCheck, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
  { href: '/admin/contacts', labelKey: 'navContacts', icon: Mail, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
  { href: '/admin/settings', labelKey: 'navSettings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { href: '/admin/content', labelKey: 'navContent', icon: FileText, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { href: '/admin/users', labelKey: 'navUsers', icon: Users, roles: ['SUPER_ADMIN'] },
  { href: '/admin/audit-logs', labelKey: 'navAuditLogs', icon: History, roles: ['SUPER_ADMIN'] },
  { href: '/admin/change-password', labelKey: 'navChangePassword', icon: KeyRound, roles: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] },
];

export function AdminShell({
  admin,
  forbidden = false,
  children,
}: {
  admin: { name: string; email: string; role: AdminRole; mustChangePassword: boolean };
  forbidden?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations('admin');
  const tRoles = useTranslations('roles');
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(admin.role));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1F2124] text-[#E6E8EA]">
      <div className="p-5 border-b border-[#3A4148] flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5">
          <img src="/brand/logo-mark.svg" alt="Deal4Wheels" className="w-9 h-9" />
          <div>
            <div className="font-extrabold text-sm text-white">{t('panelTitle')}</div>
            <div className="text-[11px] font-semibold text-[#FF7A00]">{tRoles(admin.role)}</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#E6E8EA] hover:bg-[#3A4148]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#E10600] text-white'
                  : 'text-[#E6E8EA]/80 hover:bg-[#3A4148]/70 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#3A4148] space-y-3 text-xs">
        <div className="text-[#E6E8EA]/70">
          <div>{t('signedInAs')}</div>
          <div className="font-bold text-white truncate">{admin.name}</div>
          <div className="truncate opacity-75">{admin.email}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3A4148] py-2 px-2.5 hover:bg-[#3A4148] text-white font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t('backToSite')}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3A4148] hover:bg-[#E10600] py-2 px-3 text-white font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F7F5]">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#3A4148]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E6E8EA] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E6E8EA] text-[#1F2124]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm sm:text-base text-[#1F2124] truncate">
              {t('panelTitle')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher variant="light" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {forbidden ? (
            <div className="rounded-2xl bg-white border border-[#E10600]/30 p-8 text-center space-y-3 max-w-lg mx-auto mt-10">
              <ShieldAlert className="w-12 h-12 text-[#E10600] mx-auto" />
              <h1 className="text-2xl font-extrabold text-[#1F2124]">{t('forbiddenTitle')}</h1>
              <p className="text-sm text-[#3A4148]">{t('forbiddenDesc')}</p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
