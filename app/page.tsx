'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { BAKERY_IMAGES, formatPrice } from '@/lib/seed-data';

const HERO_SLIDES = [
  {
    src: '/images/hero-1.jpg',
    alt: 'Two-tier raspberry and vanilla bean buttercream celebration cake',
    eyebrow: 'Fresh every morning',
    title: 'Cakes baked for the moments worth',
    highlight: 'gathering',
    after: 'for.',
    subtitle: 'Small-batch fruit sponges, whipped Swiss meringue, and custom celebration tiers.',
  },
  {
    src: '/images/hero-2.jpg',
    alt: 'Strawberry pistachio layer cake',
    eyebrow: 'Seasonal Collection',
    title: 'Crafted with real fruit &',
    highlight: 'cultured',
    after: 'butter.',
    subtitle: 'Hand-layered cakes made to order for birthdays, dinners, and weekend tables.',
  },
  {
    src: '/images/hero-4.jpg',
    alt: 'Lemon and elderflower celebration cake',
    eyebrow: 'Custom Orders',
    title: 'Designed for your',
    highlight: 'celebration',
    after: '.',
    subtitle: 'Choose your sponge, filling, florals, and inscription.',
  },
];

const MARQUEE_ITEMS = [
  'Baked fresh daily',
  'Small-batch sponges',
  'Swiss meringue buttercream',
  'Custom celebration tiers',
  'Local morning delivery',
  'Seasonal fruit fillings',
  'Handcrafted florals',
];

export default function LandingPage() {
  const { publicCakes } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];

  return (
    <StoreShell>
      {/* Full-Screen Image Carousel Hero */}
      <section className="relative w-full h-[82vh] min-h-[520px] max-h-[860px] overflow-hidden bg-[#1B1C1A]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <CakeImage
              src={current.src}
              alt={current.alt}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Gradient scrim for crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/25 pointer-events-none" />

        {/* Overlay Content */}
        <div className="relative z-10 h-full max-w-6xl mx-auto px-5 sm:px-gutter-xl flex flex-col justify-end pb-16 sm:pb-24">
          <motion.div
            key={`text-${activeSlide}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
            className="max-w-2xl flex flex-col items-start gap-4 text-white"
          >
            <span className="font-body text-label-md uppercase tracking-[0.2em] text-white/85">
              {current.eyebrow}
            </span>
            <h1 className="font-headline text-[40px] leading-[46px] sm:text-[58px] sm:leading-[64px] tracking-tight text-balance">
              {current.title}{' '}
              <span className="italic text-[#FFD0DF]">{current.highlight}</span>
              {current.after ? ` ${current.after}` : ''}
            </h1>
            <p className="font-body text-body-lg text-white/90 max-w-lg text-pretty">
              {current.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/cakes"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-body text-label-lg">Explore cakes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/custom-orders"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/15 backdrop-blur-sm text-white border border-white/35 hover:bg-white/25 transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-body text-label-lg">Custom order</span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Pagination Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.alt}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeSlide ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Infinite Marquee Strip */}
      <div className="w-full overflow-hidden bg-light-primary text-light-on-primary py-3.5 border-y border-light-primary-container select-none">
        <div className="animate-marquee items-center">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              <span className="font-headline italic text-[20px] sm:text-[22px] tracking-wide">
                {item}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/60" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>

      {/* All Cakes Grid */}
      <section className="max-w-6xl mx-auto px-5 sm:px-gutter-xl py-14 sm:py-20 flex flex-col gap-10">
        <div className="flex flex-col items-center text-center gap-2">
          <h2 className="font-headline text-[34px] leading-[40px] sm:text-display-lg text-light-on-surface">
            Our Cakes
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Handcrafted whole cakes ready for pickup or local delivery.
          </p>
        </div>

        {publicCakes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {publicCakes.map((cake) => (
              <article
                key={cake.id}
                className="group rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col h-full shadow-xs hover:shadow-md transition-all duration-state-change hover:-translate-y-0.5"
              >
                <Link
                  href={`/cakes/${cake.slug}`}
                  className="block overflow-hidden bg-light-surface-container-low"
                >
                  <CakeImage
                    src={cake.imageUrl}
                    alt={cake.name}
                    className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-label-sm text-light-primary uppercase tracking-wide">
                      {cake.category}
                    </span>
                    <Link
                      href={`/cakes/${cake.slug}`}
                      className="hover:text-light-primary transition-colors"
                    >
                      <h3 className="font-body text-title-md text-light-on-surface">
                        {cake.name}
                      </h3>
                    </Link>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {cake.shortDescription}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {formatPrice(cake.price)}
                    </span>
                    <Link
                      href={`/cakes/${cake.slug}`}
                      className="inline-flex items-center gap-1 font-body text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      Order
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-low p-10 text-center flex flex-col items-center gap-3">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Fresh cakes coming soon
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Our menu is updated directly by our bakers. Visit the admin portal to add your first cake listing.
            </p>
          </div>
        )}

        <div className="flex justify-center pt-2">
          <Link
            href="/cakes"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg"
          >
            <span>Explore all cakes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </StoreShell>
  );
}
