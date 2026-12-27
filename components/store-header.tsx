'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { useStore } from '@/components/store-provider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/cakes', label: 'All cakes' },
  { href: '/custom-orders', label: 'Custom orders' },
  { href: '/visit', label: 'Visit us' },
];

export function StoreHeader({ initialSearch = '' }: { initialSearch?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { bagCount, openBag } = useStore();
  const [query, setQuery] = useState(initialSearch);
  const [prevInitialSearch, setPrevInitialSearch] = useState(initialSearch);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (prevInitialSearch !== initialSearch) {
    setPrevInitialSearch(initialSearch);
    setQuery(initialSearch);
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/search');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest/90 backdrop-blur-md border-b border-light-outline-variant/70">
      <div className="max-w-6xl mx-auto px-5 sm:px-gutter-xl h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <BrandLogo size="md" className="transition-transform duration-200 group-hover:scale-105" />
          <span className="font-headline text-[22px] tracking-tight text-light-on-surface whitespace-nowrap">
            Cake Delight
          </span>
        </Link>

        {/* Centered Pill Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low/90 border border-light-outline-variant/70"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'px-4 py-1.5 rounded-full font-body text-label-lg whitespace-nowrap shrink-0 transition-all duration-150',
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/search"
            aria-label="Search cakes"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant/80 text-light-on-surface-variant hover:text-light-primary hover:border-light-primary/40 hover:bg-light-surface-container-low transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openBag}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Open bag with ${bagCount} items`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-label-lg hidden sm:inline">Bag</span>
            <span className="font-mono text-[11px] tabular-nums min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center rounded-full bg-white/20 text-white">
              {bagCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-light-outline-variant/70 bg-light-surface-container-lowest px-5 py-4 flex flex-col gap-4">
          <form className="flex items-center relative" onSubmit={handleSearchSubmit}>
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cakes..."
              aria-label="Search cakes"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </form>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'px-4 py-2.5 rounded-full font-body text-label-lg',
                    isActive
                      ? 'bg-light-surface-variant text-light-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
