import Link from 'next/link';

export function StoreFooter() {
  return (
    <footer className="bg-light-surface-container-low border-t border-light-outline-variant">
      <div className="max-w-6xl mx-auto px-5 sm:px-gutter-xl py-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-title-lg text-light-on-surface">
            Cake Delight
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Hill View Area, Jugsalai, Jamshedpur · +91 90065 70649 · cakeedelights.2425@gmail.com
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <Link
            href="/cakes"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
          >
            All cakes
          </Link>
          <Link
            href="/custom-orders"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
          >
            Custom cake inquiry
          </Link>
          <Link
            href="/admin/login"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
          >
            Staff sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
