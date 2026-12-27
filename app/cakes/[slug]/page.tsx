'use client';

import { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { formatPrice, getCakeSizeOptions, getStatusMeta } from '@/lib/seed-data';
import type { FulfillmentMethod } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function CakeDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { publicCakes, cakes, addToBag, openBag } = useStore();

  const cake = useMemo(
    () =>
      cakes.find((item) => item.slug === slug || item.id === slug) ??
      publicCakes[0],
    [cakes, publicCakes, slug]
  );

  const sizes = useMemo(() => getCakeSizeOptions(cake.price), [cake.price]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [customWeight, setCustomWeight] = useState('');
  const [inscription, setInscription] = useState('');
  const [showAddedToast, setShowAddedToast] = useState(false);
  const fulfillment: FulfillmentMethod = 'pickup';

  const parsedCustomWeight = Number.parseFloat(customWeight);
  const useCustomWeight = !Number.isNaN(parsedCustomWeight) && parsedCustomWeight > 0;

  const gallery = cake.gallery.length > 0 ? cake.gallery : [cake.imageUrl];
  const activePhoto = gallery[activePhotoIndex] ?? cake.imageUrl;
  const presetSize = sizes[selectedSizeIndex] ?? sizes[0];
  const selectedSize = useCustomWeight
    ? {
        label: `${parsedCustomWeight} ${parsedCustomWeight === 1 ? 'Pound' : 'Pounds'}`,
        servings: 'Custom weight',
        price: cake.price * parsedCustomWeight,
      }
    : presetSize;
  const status = getStatusMeta(cake.status);
  const isSoldOut = cake.status === 'sold_out';

  const relatedCakes = useMemo(
    () => publicCakes.filter((item) => item.id !== cake.id).slice(0, 3),
    [publicCakes, cake.id]
  );

  const handleAddToBag = () => {
    if (isSoldOut) return;
    addToBag({
      cake,
      sizeLabel: selectedSize.label,
      servings: selectedSize.servings,
      unitPrice: selectedSize.price,
      fulfillment,
      inscription,
    });
    setShowAddedToast(true);
  };

  return (
    <StoreShell>
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-gutter-xl flex flex-col gap-section">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-on-surface-variant"
        >
          <Link href="/cakes" className="hover:text-light-primary">
            All cakes
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/cakes" className="hover:text-light-primary">
            {cake.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface">{cake.name}</span>
        </nav>

        {/* Main Product Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Cake Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
              <CakeImage
                key={activePhoto}
                src={activePhoto}
                alt={cake.name}
                className="w-full aspect-square object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-gutter-md">
                {gallery.slice(0, 3).map((photo, index) => (
                  <button
                    key={`${photo}-${index}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(index)}
                    aria-label={`View photo ${index + 1} of ${cake.name}`}
                    className={cn(
                      'rounded-lg overflow-hidden cursor-pointer transition-colors duration-state-change',
                      index === activePhotoIndex
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:border-light-primary'
                    )}
                  >
                    <CakeImage
                      src={photo}
                      alt={`${cake.name} thumbnail ${index + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Ordering Controls */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span
                role="status"
                className={cn(
                  'w-fit inline-flex items-center px-2.5 py-1 rounded-full font-body text-label-sm',
                  status.className
                )}
              >
                {status.detailLabel}
              </span>
              <h1 className="font-headline text-[36px] leading-[42px] sm:text-display-lg text-light-on-surface text-balance">
                {cake.name}
              </h1>
              <p className="font-mono text-headline-md tabular-nums text-light-on-surface">
                {formatPrice(selectedSize.price)}
              </p>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {cake.fullDescription}
              </p>
            </div>

            {/* Weight Selector */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-light-on-surface">
                Select weight ({formatPrice(cake.price)} / Pound)
              </span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {sizes.map((size, idx) => {
                  const isSelected = !useCustomWeight && idx === selectedSizeIndex;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      onClick={() => {
                        setCustomWeight('');
                        setSelectedSizeIndex(idx);
                        setShowAddedToast(false);
                      }}
                      className={cn(
                        'p-3 rounded-lg text-left cursor-pointer transition-colors duration-state-change',
                        isSelected
                          ? 'border-2 border-light-primary bg-light-surface-variant'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                      )}
                    >
                      <span
                        className={cn(
                          'font-body text-label-lg block',
                          isSelected ? 'text-light-primary' : 'text-light-on-surface'
                        )}
                      >
                        {size.label}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant block">
                        {size.servings}
                      </span>
                    </button>
                  );
                })}
              </div>
              <label className="flex flex-col gap-1 pt-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Or enter custom weight (Pounds)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={customWeight}
                  onChange={(e) => {
                    setCustomWeight(e.target.value);
                    setShowAddedToast(false);
                  }}
                  placeholder="e.g. 1.5, 4, 5.5"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-mono text-mono-md tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            {/* Optional Inscription */}
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Chocolate plaque inscription (optional)
              </span>
              <input
                type="text"
                maxLength={40}
                value={inscription}
                onChange={(e) => setInscription(e.target.value)}
                placeholder="e.g. Happy Birthday, Priya!"
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {showAddedToast && (
              <div
                role="status"
                className="px-4 py-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-tertiary font-body text-body-sm flex items-center justify-between gap-4"
              >
                <span>
                  Added {cake.name} ({selectedSize.label}) to your bag.
                </span>
                <button
                  type="button"
                  onClick={openBag}
                  className="font-medium text-light-primary hover:underline whitespace-nowrap cursor-pointer"
                >
                  View bag
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAddToBag}
              className={cn(
                'w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg transition-colors duration-state-change font-body text-label-lg',
                isSoldOut
                  ? 'bg-light-surface-container text-light-on-surface-variant opacity-60 cursor-not-allowed'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer'
              )}
            >
              {isSoldOut
                ? 'Sold out · Back tomorrow'
                : `Add to bag — ${formatPrice(selectedSize.price)}`}
            </button>

            {/* Allergens & Care */}
            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface">
                Ingredients &amp; care
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {cake.ingredientsCare}
              </p>
            </div>
          </div>
        </section>

        {/* Related Cakes */}
        {relatedCakes.length > 0 && (
          <section className="pt-section border-t border-light-outline-variant flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Pairs well with
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {relatedCakes.map((item) => (
                <Link
                  key={item.id}
                  href={`/cakes/${item.slug}`}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col h-full transition-transform duration-state-change hover:-translate-y-0.5"
                >
                  <CakeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="p-gutter-md flex items-center justify-between gap-2">
                    <span className="font-body text-title-md text-light-on-surface">
                      {item.name}
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface shrink-0">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </StoreShell>
  );
}
