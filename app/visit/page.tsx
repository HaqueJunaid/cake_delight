import Link from 'next/link';
import { Clock, MapPin, Phone } from 'lucide-react';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { BAKERY_IMAGES } from '@/lib/seed-data';

export default function VisitUsPage() {
  return (
    <StoreShell>
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-section flex flex-col gap-section">
        <header className="max-w-2xl flex flex-col gap-2">
          <h1 className="font-headline text-[36px] leading-[42px] sm:text-display-lg text-light-on-surface">
            Visit us in Jugsalai, Jamshedpur
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Our sunlit counter opens every Tuesday through Sunday with whole layer cakes, fruit sponges, and morning coffee.
          </p>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <CakeImage
              src={BAKERY_IMAGES.bakeryCounter}
              alt="Cake Delight display counter on Alder Street"
              className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-body text-title-md text-light-on-surface">
                    Bakehouse &amp; pickup counter
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Hill View Area, Jugsalai, Jamshedpur
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-body text-title-md text-light-on-surface">
                    Counter hours
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Tuesday–Sunday, 8:00 am–6:00 pm
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Closed Mondays for fruit preserves and prep
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-body text-title-md text-light-on-surface">
                    Direct counter line
                  </h2>
                  <p className="font-mono text-mono-md text-light-on-surface-variant">
                    +91 90065 70649
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    cakeedelights.2425@gmail.com
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap gap-3">
              <Link
                href="/cakes"
                className="px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg"
              >
                Browse cakes
              </Link>
              <Link
                href="/custom-orders"
                className="px-5 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-lg"
              >
                Custom inquiry
              </Link>
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
