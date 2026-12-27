'use client';

import { AdminShell } from '@/components/admin-shell';
import { CakeForm } from '@/components/cake-form';

export default function AddNewCakePage() {
  return (
    <AdminShell>
      <CakeForm />
    </AdminShell>
  );
}
