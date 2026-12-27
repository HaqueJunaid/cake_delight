'use client';

import { use } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin-shell';
import { CakeForm } from '@/components/cake-form';
import { useStore } from '@/components/store-provider';

export default function EditCakePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { cakes } = useStore();
  const cake = cakes.find((item) => item.id === id);

  return (
    <AdminShell>
      {cake ? (
        <CakeForm existingCake={cake} />
      ) : (
        <div className="p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-start gap-3">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Cake not found
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            This cake may have been removed from the catalog.
          </p>
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg"
          >
            Back to all cakes
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
