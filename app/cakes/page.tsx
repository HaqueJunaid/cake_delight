'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { formatPrice, getStatusMeta } from '@/lib/seed-data';
import { cn } from '@/lib/utils';
import type { Cake } from '@/lib/types';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const BASE_CATEGORIES = ['all', 'Signature Layer', 'Seasonal Fruit', 'Celebration'] as const;

export default function AllCakesPage() {
  const { publicCakes, addToBag } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const extras = publicCakes
      .map((c) => c.category)
      .filter((cat) => !BASE_CATEGORIES.includes(cat as (typeof BASE_CATEGORIES)[number]));
    return [...BASE_CATEGORIES, ...Array.from(new Set(extras))];
  }, [publicCakes]);

  const filteredCakes = useMemo(() => {
    const list = publicCakes.filter(
      (cake) => selectedCategory === 'all' || cake.category === selectedCategory
    );
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [publicCakes, selectedCategory, sortBy]);

  const handleQuickAdd = (cake: Cake) => {
    addToBag({
      cake,
      sizeLabel: '6″ Cake',
      servings: cake.servings,
      unitPrice: cake.price,
      fulfillment: 'pickup',
    });
    setAddedId(cake.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === cake.id ? null : prev));
    }, 1200);
  };

  return (
    <StoreShell>
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Page Title & Filter Bar */}
        <header className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[36px] leading-[42px] sm:text-display-lg text-light-on-surface">
              All cakes
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              {publicCakes.length} signature and seasonal whole cakes, baked to order for pickup or local delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      'px-4 py-2 rounded-full font-body text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap',
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                    )}
                  >
                    {category === 'all' ? 'All cakes' : category}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2">
                <span className="font-body text-label-md text-light-on-surface-variant">
                  Sort
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3.5 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to high</option>
                  <option value="price-desc">Price: High to low</option>
                </select>
              </label>
            </div>
          </div>
        </header>

        {/* 3-Column Cake Grid */}
        {filteredCakes.length === 0 ? (
          <div className="p-section rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <p className="font-headline text-headline-md text-light-on-surface">
              No cakes in this category right now
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Switch to another category to see what is fresh on the counter today.
            </p>
          </div>
        ) : (
          <section
            aria-label="Cake catalog"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
          >
            {filteredCakes.map((cake) => {
              const status = getStatusMeta(cake.status);
              const isSoldOut = cake.status === 'sold_out';
              const isAdded = addedId === cake.id;

              return (
                <article
                  key={cake.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col h-full transition-transform duration-state-change hover:-translate-y-0.5"
                >
                  <div className="relative">
                    <Link href={`/cakes/${cake.slug}`} className="block overflow-hidden">
                      <CakeImage
                        src={cake.imageUrl}
                        alt={cake.name}
                        className="w-full aspect-square object-cover"
                      />
                    </Link>
                    <span
                      role="status"
                      className={cn(
                        'absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full font-body text-label-sm',
                        status.className
                      )}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          href={`/cakes/${cake.slug}`}
                          className="hover:text-light-primary transition-colors"
                        >
                          <h2 className="font-body text-title-md text-light-on-surface">
                            {cake.name}
                          </h2>
                        </Link>
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface shrink-0">
                          {formatPrice(cake.price)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {cake.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-gutter-sm border-t border-light-outline-variant">
                      {isSoldOut ? (
                        <button
                          type="button"
                          disabled
                          className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-light-surface-container text-light-on-surface-variant opacity-60 cursor-not-allowed font-body text-label-md"
                        >
                          Back tomorrow
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(cake)}
                          className={cn(
                            'flex-1 inline-flex items-center justify-center px-4 py-2 rounded-lg transition-colors duration-state-change font-body text-label-md cursor-pointer',
                            isAdded
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                          )}
                        >
                          {isAdded ? 'Added' : 'Add to bag'}
                        </button>
                      )}
                      <Link
                        href={`/cakes/${cake.slug}`}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change font-body text-label-md whitespace-nowrap"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </StoreShell>
  );
}
