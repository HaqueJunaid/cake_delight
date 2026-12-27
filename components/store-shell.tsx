'use client';

import React from 'react';
import { StoreHeader } from '@/components/store-header';
import { StoreFooter } from '@/components/store-footer';
import { BagDrawer } from '@/components/bag-drawer';

interface StoreShellProps {
  children: React.ReactNode;
  initialSearch?: string;
}

export function StoreShell({ children, initialSearch = '' }: StoreShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader initialSearch={initialSearch} />
      <main className="flex-1">{children}</main>
      <StoreFooter />
      <BagDrawer />
    </div>
  );
}
