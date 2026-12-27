'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Cake as CakeIcon,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Store,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { useStore } from '@/components/store-provider';
import { cn } from '@/lib/utils';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminUser, authChecked, signOutAdmin } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (authChecked && !adminUser) {
      router.replace('/admin/login');
    }
  }, [authChecked, adminUser, router]);

  if (!authChecked || !adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="w-6 h-6 animate-spin text-light-primary" aria-hidden="true" />
          <p className="font-body text-body-md text-light-on-surface-variant">
            {authChecked ? 'Redirecting to admin sign in…' : 'Checking admin session…'}
          </p>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOutAdmin();
    router.push('/admin/login');
  };

  const navItems = [
    {
      href: '/admin',
      label: 'All cakes',
      icon: CakeIcon,
      active: pathname === '/admin' || pathname.endsWith('/edit'),
    },
    {
      href: '/admin/cakes/new',
      label: 'Add new cake',
      icon: PlusCircle,
      active: pathname === '/admin/cakes/new',
    },
    {
      href: '/',
      label: 'View storefront',
      icon: Store,
      active: false,
    },
  ];

  const renderSidebarContent = (onNavigate?: () => void) => (
    <>
      <div className="flex flex-col gap-gutter-xl">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-gutter-sm">
          <BrandLogo size="md" />
          <div>
            <span className="font-headline text-title-lg text-light-on-surface block leading-tight">
              Cake Delights
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant block">
              Admin Portal
            </span>
          </div>
        </Link>

        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-gutter-sm px-3 py-2.5 rounded-lg transition-colors duration-state-change font-body text-label-lg whitespace-nowrap',
                  item.active
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-body text-label-md shrink-0">
            {adminUser.initials}
          </span>
          <div className="min-w-0">
            <p className="font-body text-label-md text-light-on-surface truncate">
              {adminUser.name}
            </p>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              {adminUser.role}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Mobile Admin Header */}
      <header className="lg:hidden sticky top-0 z-30 h-16 px-5 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5">
          <BrandLogo size="sm" />
          <span className="font-headline text-title-lg text-light-on-surface">
            Cake Delights
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-light-outline-variant text-light-on-surface bg-light-surface-container-lowest cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-light-inverse-surface/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] min-h-full bg-light-surface-container-low border-r border-light-outline-variant flex flex-col justify-between p-gutter-lg">
            {renderSidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Persistent Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen sticky top-0 h-screen bg-light-surface-container-low border-r border-light-outline-variant flex-col justify-between p-gutter-lg">
        {renderSidebarContent()}
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-5 sm:p-gutter-xl">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
          {children}
        </div>
      </main>
    </div>
  );
}
