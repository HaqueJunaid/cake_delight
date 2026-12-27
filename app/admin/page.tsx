'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Leaf,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AdminShell } from '@/components/admin-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import {
  CAKE_CATEGORIES,
  formatPrice,
  getStatusMeta,
} from '@/lib/seed-data';
import type { Cake } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function AdminCakeListPage() {
  const { cakes, deleteCake, loadingCakes } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cakeToDelete, setCakeToDelete] = useState<Cake | null>(null);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const total = cakes.length;
    const inStock = cakes.filter((c) => c.status === 'in_stock').length;
    const seasonal = cakes.filter((c) => c.status === 'seasonal').length;
    return { total, inStock, seasonal };
  }, [cakes]);

  const filteredCakes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cakes.filter((cake) => {
      const matchesQuery =
        !q ||
        cake.name.toLowerCase().includes(q) ||
        cake.shortDescription.toLowerCase().includes(q) ||
        cake.category.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === 'all' || cake.category === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [cakes, searchQuery, categoryFilter]);

  const confirmDelete = async () => {
    if (!cakeToDelete) return;
    setDeleting(true);
    try {
      await deleteCake(cakeToDelete.id);
      setCakeToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell>
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            All cakes
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage pricing, seasonal availability, and storefront visibility across your live MongoDB menu.
          </p>
        </div>

        <Link
          href="/admin/cakes/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap shadow-xs"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="font-body text-label-lg">Add new cake</span>
        </Link>
      </header>

      {/* Summary Strip */}
      <section aria-label="Catalog summary" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Total cakes
            </span>
            <span className="font-mono text-headline-md tabular-nums text-light-on-surface">
              {stats.total}
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-variant text-light-primary">
            <Package className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>

        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              In stock for pickup
            </span>
            <span className="font-mono text-headline-md tabular-nums text-light-tertiary">
              {stats.inStock}
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-tertiary">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>

        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Seasonal specials
            </span>
            <span className="font-mono text-headline-md tabular-nums text-light-secondary">
              {stats.seasonal}
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-secondary">
            <Leaf className="w-5 h-5" aria-hidden="true" />
          </span>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section aria-label="Filter cakes" className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex-1 min-w-[260px] max-w-md">
          <label className="block">
            <span className="sr-only">Search cakes</span>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by cake name or flavor..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
            </div>
          </label>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <label className="flex items-center gap-2">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Category
            </span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary cursor-pointer"
            >
              <option value="all">All categories</option>
              {CAKE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Cake Catalog Table */}
      <div className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-xs">
        {loadingCakes ? (
          <div className="p-gutter-xl flex items-center justify-center gap-2 text-light-on-surface-variant">
            <Loader2 className="w-5 h-5 animate-spin text-light-primary" aria-hidden="true" />
            <span className="font-body text-body-md">Loading cakes from MongoDB…</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-6 py-3.5 font-body text-label-md text-light-on-surface-variant">
                    Cake
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-body text-label-md text-light-on-surface-variant">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-body text-label-md text-light-on-surface-variant">
                    Servings
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-body text-label-md text-light-on-surface-variant">
                    Price
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-body text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right font-body text-label-md text-light-on-surface-variant">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredCakes.map((cake) => {
                  const status = getStatusMeta(cake.status);
                  return (
                    <tr
                      key={cake.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-gutter-md">
                          <CakeImage
                            src={cake.imageUrl}
                            alt={cake.name}
                            className="w-12 h-12 rounded-lg object-cover border border-light-outline-variant shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-body text-title-md text-light-on-surface">
                                {cake.name}
                              </span>
                              {cake.featured && (
                                <span
                                  title="Featured on homepage"
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-light-surface-variant text-light-primary text-[11px] font-medium"
                                >
                                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                                  Featured
                                </span>
                              )}
                            </div>
                            <span className="font-body text-body-sm text-light-on-surface-variant truncate max-w-xs">
                              {cake.shortDescription}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          {cake.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                          {cake.tableServings}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                          {formatPrice(cake.price)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          role="status"
                          className={cn(
                            'inline-flex items-center px-2.5 py-1 rounded-full font-body text-label-sm',
                            status.className
                          )}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/admin/cakes/${cake.id}/edit`}
                            aria-label={`Edit ${cake.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-state-change"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setCakeToDelete(cake)}
                            aria-label={`Remove ${cake.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container cursor-pointer transition-colors duration-state-change"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loadingCakes && filteredCakes.length === 0 && (
          <div className="p-gutter-xl text-center flex flex-col items-center gap-3">
            <p className="font-headline text-headline-md text-light-on-surface">
              {cakes.length === 0 ? 'No cakes in your catalog yet' : 'No matching cakes'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
              {cakes.length === 0
                ? 'Add your first cake listing to publish it directly to the Cake Delight storefront.'
                : 'Try clearing your search or selecting another category.'}
            </p>
            {cakes.length === 0 && (
              <Link
                href="/admin/cakes/new"
                className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add your first cake</span>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Inline Delete Confirmation Dialog */}
      {cakeToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-light-inverse-surface/40"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm cake removal"
        >
          <div className="w-full max-w-md p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md shadow-lg">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Remove cake?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                <strong className="font-semibold text-light-on-surface">
                  {cakeToDelete.name}
                </strong>{' '}
                will be permanently removed from MongoDB and the storefront.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setCakeToDelete(null)}
                className="px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-body text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-error text-light-on-error hover:opacity-90 disabled:opacity-60 font-body text-label-lg cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>Remove cake</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
