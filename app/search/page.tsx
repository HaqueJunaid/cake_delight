'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Croissant, Search } from 'lucide-react';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { formatPrice, getStatusMeta } from '@/lib/seed-data';
import { cn } from '@/lib/utils';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('q') ?? '';
  const { publicCakes } = useStore();

  const [query, setQuery] = useState(initialParam);
  const [prevParam, setPrevParam] = useState(initialParam);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [nutFreeOnly, setNutFreeOnly] = useState(false);

  if (prevParam !== initialParam) {
    setPrevParam(initialParam);
    setQuery(initialParam);
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicCakes.filter((cake) => {
      if (inStockOnly && cake.status !== 'in_stock') return false;
      if (nutFreeOnly && !cake.dietaryLabels.includes('Nut-free')) return false;
      if (!q) {
        return true;
      }
      const haystack = `${cake.name} ${cake.category} ${cake.shortDescription} ${cake.fullDescription} ${cake.ingredientsCare} ${cake.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [publicCakes, query, inStockOnly, nutFreeOnly]);

  const queryDisplay = query.trim() ? `“${query.trim()}”` : '“fruit & cream”';

  return (
    <StoreShell initialSearch={query}>
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        {/* Search Query Header */}
        <header className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h1 className="font-headline text-[36px] leading-[42px] sm:text-display-lg text-light-on-surface">
              Results for <span className="text-light-primary">{queryDisplay}</span>
            </h1>
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
              {results.length} {results.length === 1 ? 'cake' : 'cakes'} found
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <div className="flex-1 min-w-[260px] max-w-lg">
              <label className="block">
                <span className="sr-only">Refine search</span>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try strawberry, honey, lemon, or pistachio..."
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                aria-pressed={inStockOnly}
                className={cn(
                  'px-3.5 py-1.5 rounded-full font-body text-label-md transition-colors duration-state-change cursor-pointer',
                  inStockOnly
                    ? 'bg-light-surface-variant text-light-primary border border-light-primary/30'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                )}
              >
                In stock today
              </button>
              <button
                type="button"
                onClick={() => setNutFreeOnly((v) => !v)}
                aria-pressed={nutFreeOnly}
                className={cn(
                  'px-3.5 py-1.5 rounded-full font-body text-label-md transition-colors duration-state-change cursor-pointer',
                  nutFreeOnly
                    ? 'bg-light-surface-variant text-light-primary border border-light-primary/30'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                )}
              >
                Nut-free options
              </button>
            </div>
          </div>
        </header>

        {/* Search Results List */}
        {results.length === 0 ? (
          <div className="p-section rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-gutter-sm">
            <Croissant className="w-10 h-10 text-light-on-surface-variant" aria-hidden="true" />
            <p className="font-headline text-headline-md text-light-on-surface">
              No cakes matched that search
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Try searching for strawberry, fig, lemon, or browse the full menu.
            </p>
            <Link
              href="/cakes"
              className="mt-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg"
            >
              Browse all cakes
            </Link>
          </div>
        ) : (
          <section aria-label="Matching cakes" className="flex flex-col gap-gutter-md">
            {results.map((cake) => {
              const status = getStatusMeta(cake.status);
              const isNutFree = cake.dietaryLabels.includes('Nut-free');

              return (
                <article
                  key={cake.id}
                  className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center"
                >
                  <div className="md:col-span-3">
                    <Link href={`/cakes/${cake.slug}`} className="block overflow-hidden rounded-lg">
                      <CakeImage
                        src={cake.imageUrl}
                        alt={cake.name}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                    </Link>
                  </div>
                  <div className="md:col-span-6 flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        role="status"
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-sm',
                          status.className
                        )}
                      >
                        {status.label}
                      </span>
                      <span className="font-body text-label-md text-light-on-surface-variant">
                        {cake.category}
                      </span>
                    </div>
                    <Link
                      href={`/cakes/${cake.slug}`}
                      className="hover:text-light-primary transition-colors w-fit"
                    >
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {cake.name}
                      </h2>
                    </Link>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {cake.fullDescription}
                    </p>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Serves {cake.tableServings} ·{' '}
                      {isNutFree ? 'Nut-free' : 'Ready for pickup tomorrow'}
                    </span>
                  </div>
                  <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-end justify-between gap-gutter-md">
                    <span className="font-mono text-title-lg tabular-nums text-light-on-surface">
                      {formatPrice(cake.price)}
                    </span>
                    <Link
                      href={`/cakes/${cake.slug}`}
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg whitespace-nowrap"
                    >
                      View cake
                    </Link>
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

export default function SearchResultsPage() {
  return (
    <Suspense
      fallback={
        <StoreShell>
          <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-section">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Loading search results…
            </p>
          </div>
        </StoreShell>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
